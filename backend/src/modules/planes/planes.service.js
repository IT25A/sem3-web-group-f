const { run, get, all } = require("../../database");

class ConflictError extends Error {}
class InvalidTypeError extends Error {}
class ForbiddenError extends Error {}

const SELECT_PLANE = `
  SELECT p.registration, p.type, t.manufacturer
  FROM Planes p JOIN PlaneType t ON t.icaoName = p.type`;


/**
 * Creates new plane
 * @param param0
 * @param param0.registration
 * @param param0.type
 * @param param0.userId
 * @returns {Promise<unknown>}
 */
async function createPlane({ registration, type, userId }) {
	try {
		await run("INSERT INTO Planes (registration, type, userId) VALUES (?, ?, ?)", [registration, type, userId]);
		return await findByRegistration(registration);
	}
	catch (err) {
		if (err.message.includes("UNIQUE constraint failed")) {
			throw new ConflictError("Registration already exists");
		}
		if (err.message.includes("FOREIGN KEY constraint failed")) {
			throw new InvalidTypeError("Plane type does not exist");
		}
		throw err;
	}
}

/**
 * Returns a single plane identified by its registration
 * @param registration
 * @returns promise of a single plane
 */
async function findByRegistration(registration) {
	return await get(`${SELECT_PLANE} WHERE p.registration = ?`, [registration]);
}

/**
 * Returns a list of all planes
 * @returns promise of a list of planes
 */
async function findAll() {
	return await all(`${SELECT_PLANE} ORDER BY p.registration`);
}

/**
 * Deletes plane if created by user
 * @param registration
 * @param userId
 * @returns {Promise<{registration: *, changes: *}>}
 */
async function deletePlane(registration, userId) {
	const plane = await get("SELECT registration, userId FROM Planes WHERE registration = ?", [registration]);
	if (!plane) {
		return { registration, changes: 0 };
	}
	if (plane.userId !== userId) {
		throw new ForbiddenError("You can only delete your own plane");
	}

	const { changes } = await run("DELETE FROM Planes WHERE registration = ? AND userId = ?", [registration, userId]);
	return { registration, changes };
}

module.exports = { createPlane, findByRegistration, findAll, deletePlane, ConflictError, InvalidTypeError, ForbiddenError };