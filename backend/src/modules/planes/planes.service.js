const { run, get, all } = require("../../database");

class ConflictError extends Error {}
class InvalidTypeError extends Error {}

const SELECT_PLANE = `
  SELECT p.registration, t.icaoName, t.manufacturer
  FROM Planes p JOIN PlaneTypes t ON t.icaoName = p.type`;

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

async function findByRegistration(registration) {
	return await get(`${SELECT_PLANE} WHERE p.registration = ?`, [registration]);
}

async function findAll() {
	return await all(`${SELECT_PLANE} ORDER BY p.registration`);
}

async function deletePlane(registration) {
	const { changes } = await run("DELETE FROM Planes WHERE registration = ?", [registration]);
	return { registration, changes };
}

module.exports = { createPlane, findByRegistration, findAll, deletePlane, ConflictError, InvalidTypeError };