import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import request from "supertest";
import { createApp } from "./app.js";
import { createDatabase, type SqliteDatabase } from "./database.js";

describe("PlaneBook API", () => {
  let database: SqliteDatabase;
  let client: ReturnType<typeof request>;

  beforeEach(() => {
    database = createDatabase(":memory:");
    client = request(createApp(database));
  });

  afterEach(() => database.close());

  it("reports health and returns empty collections", async () => {
    const health = await client.get("/health");
    const types = await client.get("/api/v1/plane-types");
    const planes = await client.get("/api/v1/planes");

    assert.equal(health.status, 200);
    assert.deepEqual(health.body, { status: "ok" });
    assert.deepEqual(types.body, []);
    assert.deepEqual(planes.body, []);
  });

  it("creates, reads, updates, and deletes aircraft types", async () => {
    const created = await client
      .post("/api/v1/plane-types")
      .send({ icaoName: "A320", manufacturer: "Airbus" });

    assert.equal(created.status, 201);
    assert.equal(created.headers.location, "/api/v1/plane-types/A320");
    assert.deepEqual(created.body, { icaoName: "A320", manufacturer: "Airbus" });

    const updated = await client
      .patch("/api/v1/plane-types/A320")
      .send({ manufacturer: "Airbus SE" });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.manufacturer, "Airbus SE");

    assert.equal((await client.delete("/api/v1/plane-types/A320")).status, 204);
    assert.equal((await client.get("/api/v1/plane-types/A320")).status, 404);
  });

  it("creates, reads, updates, and deletes planes using their aircraft type", async () => {
    await client
      .post("/api/v1/plane-types")
      .send({ icaoName: "A320", manufacturer: "Airbus" });

    const created = await client
      .post("/api/v1/planes")
      .send({ registration: "D-ABCD", typeIcaoName: "A320" });
    assert.equal(created.status, 201);
    assert.deepEqual(created.body, {
      registration: "D-ABCD",
      type: { icaoName: "A320", manufacturer: "Airbus" },
    });

    const updatedType = await client
      .post("/api/v1/plane-types")
      .send({ icaoName: "B738", manufacturer: "Boeing" });
    assert.equal(updatedType.status, 201);

    const updated = await client
      .patch("/api/v1/planes/D-ABCD")
      .send({ typeIcaoName: "B738" });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.type.icaoName, "B738");

    assert.equal((await client.get("/api/v1/planes/D-ABCD")).status, 200);
    assert.equal((await client.delete("/api/v1/planes/D-ABCD")).status, 204);
    assert.equal((await client.get("/api/v1/planes/D-ABCD")).status, 404);
  });

  it("rejects invalid input and duplicate identifiers with stable errors", async () => {
    const invalid = await client
      .post("/api/v1/plane-types")
      .send({ icaoName: "THIS-IS-TOO-LONG", manufacturer: "Airbus" });
    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.error.code, "VALIDATION_ERROR");

    const planeType = { icaoName: "A320", manufacturer: "Airbus" };
    assert.equal((await client.post("/api/v1/plane-types").send(planeType)).status, 201);
    const duplicate = await client
      .post("/api/v1/plane-types")
      .send(planeType);
    assert.equal(duplicate.status, 409);
    assert.equal(duplicate.body.error.code, "CONFLICT");
  });

  it("rejects unknown aircraft types and prevents deleting types still in use", async () => {
    const missingType = await client
      .post("/api/v1/planes")
      .send({ registration: "D-ABCD", typeIcaoName: "A320" });
    assert.equal(missingType.status, 404);

    await client
      .post("/api/v1/plane-types")
      .send({ icaoName: "A320", manufacturer: "Airbus" });
    await client
      .post("/api/v1/planes")
      .send({ registration: "D-ABCD", typeIcaoName: "A320" });

    const deletion = await client.delete("/api/v1/plane-types/A320");
    assert.equal(deletion.status, 409);
    assert.equal(deletion.body.error.code, "CONFLICT");
  });
});
