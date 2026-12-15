import { createServer } from "node:http";
import { createApp } from "./app.js";
import { createDatabase } from "./database.js";

const port = Number(process.env.PORT ?? "8080");
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

const database = createDatabase();
const server = createServer(createApp(database));

server.listen(port, "0.0.0.0", () => {
  console.info(`PlaneBook API listening on http://0.0.0.0:${port}`);
});

function shutdown(signal: string): void {
  console.info(`Received ${signal}; shutting down`);
  server.close((error) => {
    if (error) {
      console.error("Failed to close HTTP server cleanly", error);
      process.exitCode = 1;
    }
    database.close();
  });
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
