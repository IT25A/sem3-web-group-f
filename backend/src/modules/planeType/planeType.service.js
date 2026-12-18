const { run, get, all } = require("../../database");

class ConflictError extends Error {}
class InUseError extends Error {}

/**
 * Creates a PlaneType
 * @param param0
 * @param param0.icaoName
 * @param param0.manufacturer
 * @returns promise of a created planeType
 */
async function createPlaneType({ icaoName, manufacturer }) {
	try {
		await run("INSERT INTO PlaneTypes (icaoName, manufacturer) VALUES (?, ?)",
				[icaoName, manufacturer]);
		return { icaoName, manufacturer };
	} catch (err) {
		if (err.message.includes("UNIQUE constraint failed")) {
			throw new ConflictError("Plane type already exists");
		}
		throw err;
	}
}

/**
 * Returns a planType based on the ICAO identification
 * @param icaoName
 * @returns a single planeType
 */
async function findByIcaoName(icaoName) {
	return (await get("SELECT icaoName, manufacturer FROM PlaneTypes WHERE icaoName = ?", [icaoName])) ?? null;
}

/**
 * Returns all planeTypes
 * @returns promise with list of planTypes
 */
async function findAll() {
	return all("SELECT icaoName, manufacturer FROM PlaneTypes ORDER BY icaoName");
}

/**
 * Deletes planeType identified by the ICAO identification
 * @param icaoName
 * @returns promise with ID of deleted planeType and number of changes
 */
async function deletePlaneType(icaoName) {
	try {
		const { changes } = await run("DELETE FROM PlaneTypes WHERE icaoName = ?", [icaoName]);
		return { icaoName, changes };
	} catch (err) {
		if (err.message.includes("FOREIGN KEY constraint failed")) {
			throw new InUseError("Plane type is still used by planes");
		}
		throw err;
	}
}

module.exports = { createPlaneType, findByIcaoName, findAll, deletePlaneType, ConflictError, InUseError };

