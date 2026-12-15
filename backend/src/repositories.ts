import type { Plane, PlaneType } from "./domain.js";
import type { SqliteDatabase } from "./database.js";

interface PlaneTypeRow {
  icao_name: string;
  manu: string;
}

interface PlaneRow {
  registration: string;
  icao_name: string;
  manu: string;
}

export class PlaneTypeRepository {
  constructor(private readonly database: SqliteDatabase) {}

  list(): PlaneType[] {
    return this.database
      .prepare("SELECT icao_name, manu FROM plane_type ORDER BY icao_name")
      .all()
      .map((row) => this.toPlaneType(row as PlaneTypeRow));
  }

  find(icaoName: string): PlaneType | null {
    const row = this.database
      .prepare("SELECT icao_name, manu FROM plane_type WHERE icao_name = ?")
      .get(icaoName) as PlaneTypeRow | undefined;
    return row ? this.toPlaneType(row) : null;
  }

  create(planeType: PlaneType): PlaneType {
    this.database
      .prepare("INSERT INTO plane_type (icao_name, manu) VALUES (?, ?)")
      .run(planeType.icaoName, planeType.manufacturer);
    return planeType;
  }

  update(icaoName: string, manufacturer: string): PlaneType | null {
    const result = this.database
      .prepare("UPDATE plane_type SET manu = ? WHERE icao_name = ?")
      .run(manufacturer, icaoName);
    return result.changes ? { icaoName, manufacturer } : null;
  }

  delete(icaoName: string): boolean {
    return (
      this.database
        .prepare("DELETE FROM plane_type WHERE icao_name = ?")
        .run(icaoName).changes > 0
    );
  }

  private toPlaneType(row: PlaneTypeRow): PlaneType {
    return { icaoName: row.icao_name, manufacturer: row.manu };
  }
}

export class PlaneRepository {
  constructor(private readonly database: SqliteDatabase) {}

  list(): Plane[] {
    return this.database
      .prepare(
        `SELECT planes.registration, plane_type.icao_name, plane_type.manu
         FROM planes
         INNER JOIN plane_type ON planes.type = plane_type.icao_name
         ORDER BY planes.registration`,
      )
      .all()
      .map((row) => this.toPlane(row as PlaneRow));
  }

  find(registration: string): Plane | null {
    const row = this.database
      .prepare(
        `SELECT planes.registration, plane_type.icao_name, plane_type.manu
         FROM planes
         INNER JOIN plane_type ON planes.type = plane_type.icao_name
         WHERE planes.registration = ?`,
      )
      .get(registration) as PlaneRow | undefined;
    return row ? this.toPlane(row) : null;
  }

  create(registration: string, typeIcaoName: string): Plane {
    this.database
      .prepare("INSERT INTO planes (registration, type) VALUES (?, ?)")
      .run(registration, typeIcaoName);
    const plane = this.find(registration);
    if (!plane) {
      throw new Error("Inserted plane could not be loaded");
    }
    return plane;
  }

  updateType(registration: string, typeIcaoName: string): Plane | null {
    const result = this.database
      .prepare("UPDATE planes SET type = ? WHERE registration = ?")
      .run(typeIcaoName, registration);
    return result.changes ? this.find(registration) : null;
  }

  delete(registration: string): boolean {
    return (
      this.database
        .prepare("DELETE FROM planes WHERE registration = ?")
        .run(registration).changes > 0
    );
  }

  private toPlane(row: PlaneRow): Plane {
    return {
      registration: row.registration,
      type: { icaoName: row.icao_name, manufacturer: row.manu },
    };
  }
}
