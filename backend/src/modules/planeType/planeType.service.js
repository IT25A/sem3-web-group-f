const { run, get, all } = require("../../database");

class ConflictError extends Error {}
class InUseError extends Error {}
class ForbiddenError extends Error {}

/**
 * Creates new PlaneType
 * @param param0
 * @param param0.icaoName
 * @param param0.manufacturer
 * @param param0.userId
 * @returns {Promise<{icaoName: *, manufacturer: *}>}
 */
async function createPlaneType({ icaoName, manufacturer, userId }) {
	try {
		await run("INSERT INTO PlaneType (icaoName, manufacturer, userId) VALUES (?, ?, ?)",
				[icaoName, manufacturer, userId]);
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
	return (await get("SELECT icaoName, manufacturer FROM PlaneType WHERE icaoName = ?", [icaoName])) ?? null;
}

/**
 * Returns all planeTypes
 * @returns promise with list of planTypes
 */
async function findAll() {
	return all("SELECT icaoName, manufacturer FROM PlaneType ORDER BY icaoName");
}

/**
 * Deletes PlaneType if created by user
 * @param icaoName
 * @param userId
 * @returns {Promise<{icaoName: *, changes: *}>}
 */
async function deletePlaneType(icaoName, userId) {
	const type = await get("SELECT icaoName, userId FROM PlaneType WHERE icaoName = ?", [icaoName]);
	if (!type) {
		return { icaoName, changes: 0 };
	}
	if (type.userId !== userId) {
		throw new ForbiddenError("You can only delete your own plane types");
	}

	try {
		const { changes } = await run("DELETE FROM PlaneType WHERE icaoName = ? AND userId = ?", [icaoName, userId]);
		return { icaoName, changes };
	} catch (err) {
		if (err.message.includes("FOREIGN KEY constraint failed")) {
			throw new InUseError("Plane type is still used by planes");
		}
		throw err;
	}
}

module.exports = { createPlaneType, findByIcaoName, findAll, deletePlaneType, ConflictError, InUseError, ForbiddenError };

