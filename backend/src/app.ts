import cors from "cors";
import express, {
  type ErrorRequestHandler,
  type Express,
} from "express";
import helmet from "helmet";
import { ZodError } from "zod";
import type { SqliteDatabase } from "./database.js";
import { ConflictError, NotFoundError } from "./errors.js";
import { createApiRouter } from "./routes.js";

function allowedOrigins(): Set<string> {
  return new Set(
    (process.env.CORS_ORIGIN ?? "http://localhost:5173")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
  );
}

function sqliteErrorCode(error: unknown): string | undefined {
  if (
    error instanceof Error &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }
  return undefined;
}

export function createApp(database: SqliteDatabase): Express {
  const app = express();
  const origins = allowedOrigins();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || origins.has(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error("Origin is not allowed by CORS"));
      },
    }),
  );
  app.use(express.json({ limit: "16kb" }));

  app.get("/health", (_request, response) => {
    response.json({ status: "ok" });
  });
  app.use("/api/v1", createApiRouter(database));

  app.use((_request, response) => {
    response.status(404).json({
      error: { code: "NOT_FOUND", message: "Route was not found" },
    });
  });

  const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
    if (error instanceof ZodError) {
      response.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Request validation failed",
          details: error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
      });
      return;
    }

    if (error instanceof NotFoundError) {
      response.status(404).json({
        error: { code: "NOT_FOUND", message: error.message },
      });
      return;
    }

    if (error instanceof ConflictError) {
      response.status(409).json({
        error: { code: "CONFLICT", message: error.message },
      });
      return;
    }

    const databaseErrorCode = sqliteErrorCode(error);
    if (
      databaseErrorCode === "SQLITE_CONSTRAINT_PRIMARYKEY" ||
      databaseErrorCode === "SQLITE_CONSTRAINT_UNIQUE"
    ) {
      response.status(409).json({
        error: {
          code: "CONFLICT",
          message: "A resource with that identifier already exists",
        },
      });
      return;
    }

    if (
      error instanceof Error &&
      error.message === "Origin is not allowed by CORS"
    ) {
      response.status(403).json({
        error: { code: "CORS_FORBIDDEN", message: "Origin is not allowed" },
      });
      return;
    }

    if (error instanceof SyntaxError && "body" in error) {
      response.status(400).json({
        error: { code: "INVALID_JSON", message: "Request body must be valid JSON" },
      });
      return;
    }

    if (
      error instanceof Error &&
      "type" in error &&
      error.type === "entity.too.large"
    ) {
      response.status(413).json({
        error: { code: "PAYLOAD_TOO_LARGE", message: "Request body is too large" },
      });
      return;
    }

    console.error("Unhandled request error", error);
    response.status(500).json({
      error: { code: "INTERNAL_SERVER_ERROR", message: "An unexpected error occurred" },
    });
  };
  app.use(errorHandler);

  return app;
}
