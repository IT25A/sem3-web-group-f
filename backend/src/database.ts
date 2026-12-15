import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export type SqliteDatabase = InstanceType<typeof Database>;

const defaultDatabasePath = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../data/data.db",
);

export function createDatabase(
  filename =
    process.env.DATABASE_PATH === ":memory:"
      ? ":memory:"
      : process.env.DATABASE_PATH
        ? resolve(process.env.DATABASE_PATH)
        : defaultDatabasePath,
): SqliteDatabase {
  if (filename !== ":memory:") {
    mkdirSync(dirname(filename), { recursive: true });
  }

  const database = new Database(filename);
  database.pragma("foreign_keys = ON");
  database.pragma("busy_timeout = 5000");
  database.exec(`
    CREATE TABLE IF NOT EXISTS plane_type (
      icao_name VARCHAR(10) NOT NULL PRIMARY KEY,
      manu VARCHAR(42) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS planes (
      registration VARCHAR(6) NOT NULL PRIMARY KEY,
      type VARCHAR(10) NOT NULL,
      FOREIGN KEY (type) REFERENCES plane_type (icao_name) ON DELETE RESTRICT
    );
  `);

  return database;
}
