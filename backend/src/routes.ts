import { Router } from "express";
import { z } from "zod";
import type { SqliteDatabase } from "./database.js";
import { ConflictError, NotFoundError } from "./errors.js";
import { PlaneRepository, PlaneTypeRepository } from "./repositories.js";
import {
  createPlaneSchema,
  icaoNameSchema,
  planeTypeSchema,
  registrationSchema,
  updatePlaneSchema,
  updatePlaneTypeSchema,
} from "./validation.js";

function parse<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw result.error;
  }
  return result.data;
}

function getPlaneTypeOrThrow(
  repository: PlaneTypeRepository,
  icaoName: string,
) {
  const planeType = repository.find(icaoName);
  if (!planeType) {
    throw new NotFoundError(`Aircraft type '${icaoName}' was not found`);
  }
  return planeType;
}

function getPlaneOrThrow(repository: PlaneRepository, registration: string) {
  const plane = repository.find(registration);
  if (!plane) {
    throw new NotFoundError(`Plane '${registration}' was not found`);
  }
  return plane;
}

export function createApiRouter(database: SqliteDatabase): Router {
  const router = Router();
  const planeTypes = new PlaneTypeRepository(database);
  const planes = new PlaneRepository(database);

  router.get("/plane-types", (_request, response) => {
    response.json(planeTypes.list());
  });

  router.get("/plane-types/:icaoName", (request, response) => {
    const icaoName = parse(icaoNameSchema, request.params.icaoName);
    response.json(getPlaneTypeOrThrow(planeTypes, icaoName));
  });

  router.post("/plane-types", (request, response) => {
    const input = parse(planeTypeSchema, request.body);
    const created = planeTypes.create(input);
    response
      .status(201)
      .location(`/api/v1/plane-types/${encodeURIComponent(created.icaoName)}`)
      .json(created);
  });

  router.patch("/plane-types/:icaoName", (request, response) => {
    const icaoName = parse(icaoNameSchema, request.params.icaoName);
    const { manufacturer } = parse(updatePlaneTypeSchema, request.body);
    const updated = planeTypes.update(icaoName, manufacturer);
    if (!updated) {
      throw new NotFoundError(`Aircraft type '${icaoName}' was not found`);
    }
    response.json(updated);
  });

  router.delete("/plane-types/:icaoName", (request, response) => {
    const icaoName = parse(icaoNameSchema, request.params.icaoName);
    try {
      if (!planeTypes.delete(icaoName)) {
        throw new NotFoundError(`Aircraft type '${icaoName}' was not found`);
      }
    } catch (error) {
      if (
        error instanceof Error &&
        "code" in error &&
        (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY" ||
          error.code === "SQLITE_CONSTRAINT_TRIGGER")
      ) {
        throw new ConflictError(
          `Aircraft type '${icaoName}' is still used by a plane`,
        );
      }
      throw error;
    }
    response.status(204).end();
  });

  router.get("/planes", (_request, response) => {
    response.json(planes.list());
  });

  router.get("/planes/:registration", (request, response) => {
    const registration = parse(
      registrationSchema,
      request.params.registration,
    );
    response.json(getPlaneOrThrow(planes, registration));
  });

  router.post("/planes", (request, response) => {
    const input = parse(createPlaneSchema, request.body);
    try {
      const created = planes.create(input.registration, input.typeIcaoName);
      response
        .status(201)
        .location(`/api/v1/planes/${encodeURIComponent(created.registration)}`)
        .json(created);
    } catch (error) {
      if (
        error instanceof Error &&
        "code" in error &&
        error.code === "SQLITE_CONSTRAINT_FOREIGNKEY"
      ) {
        throw new NotFoundError(
          `Aircraft type '${input.typeIcaoName}' was not found`,
        );
      }
      throw error;
    }
  });

  router.patch("/planes/:registration", (request, response) => {
    const registration = parse(
      registrationSchema,
      request.params.registration,
    );
    const { typeIcaoName } = parse(updatePlaneSchema, request.body);
    try {
      const updated = planes.updateType(registration, typeIcaoName);
      if (!updated) {
        throw new NotFoundError(`Plane '${registration}' was not found`);
      }
      response.json(updated);
    } catch (error) {
      if (
        error instanceof Error &&
        "code" in error &&
        error.code === "SQLITE_CONSTRAINT_FOREIGNKEY"
      ) {
        throw new NotFoundError(`Aircraft type '${typeIcaoName}' was not found`);
      }
      throw error;
    }
  });

  router.delete("/planes/:registration", (request, response) => {
    const registration = parse(
      registrationSchema,
      request.params.registration,
    );
    if (!planes.delete(registration)) {
      throw new NotFoundError(`Plane '${registration}' was not found`);
    }
    response.status(204).end();
  });

  return router;
}
