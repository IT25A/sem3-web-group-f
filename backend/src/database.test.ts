import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import Database from "better-sqlite3";
import { createDatabase } from "./database.js";

test("initializes against an existing PlaneBook schema without losing data", () => {
  const directory = mkdtempSync(join(tmpdir(), "planebook-db-"));
  const filename = join(directory, "data.db");

  try {
    const legacyDatabase = new Database(filename);
    legacyDatabase.exec(`
      CREATE TABLE plane_type (
        icao_name VARCHAR(10) NOT NULL PRIMARY KEY,
        manu VARCHAR(42) NOT NULL
      );
      CREATE TABLE planes (
        registration VARCHAR(6) NOT NULL PRIMARY KEY,
        type VARCHAR(10) NOT NULL
          REFERENCES plane_type (icao_name) ON DELETE RESTRICT
      );
      INSERT INTO plane_type (icao_name, manu) VALUES ('A320', 'Airbus');
      INSERT INTO planes (registration, type) VALUES ('D-ABCD', 'A320');
    `);
    legacyDatabase.close();

    const database = createDatabase(filename);
    try {
      assert.deepEqual(
        database
          .prepare("SELECT icao_name, manu FROM plane_type")
          .get(),
        { icao_name: "A320", manu: "Airbus" },
      );
      assert.deepEqual(
        database
          .prepare("SELECT registration, type FROM planes")
          .get(),
        { registration: "D-ABCD", type: "A320" },
      );
    } finally {
      database.close();
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
