const { run, get, all } = require("../../database");

class ConflictError extends Error {}
class InvalidTypeError extends Error {}

const SELECT_PLANE = `
  SELECT p.registration, t.icaoName, t.manufacturer
  FROM Planes p JOIN PlaneTypes t ON t.icaoName = p.type`;


/**
 * Creates a new Plane
 * @param param0
 * @param param0.registration
 * @param param0.type
 * @returns promise of the created plane
 */
async function createPlane({ registration, type }) {
	try {
		await run("INSERT INTO Planes (registration, type) VALUES (?, ?)", [registration, type]);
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
 * Deletes a plane identified by its registration
 * @param registration
 * @returns a promise with the ID of th deleted plane and the number of changes
 */
async function deletePlane(registration) {
	const { changes } = await run("DELETE FROM Planes WHERE registration = ?", [registration]);
	return { registration, changes };
}

module.exports = { createPlane, findByRegistration, findAll, deletePlane, ConflictError, InvalidTypeError };