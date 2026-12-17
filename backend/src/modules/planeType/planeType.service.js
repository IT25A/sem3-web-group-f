const { run, get, all } = require("../../database");

class ConflictError extends Error {}
class InUseError extends Error {}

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

async function findByIcaoName(icaoName) {
	return (await get("SELECT icaoName, manufacturer FROM PlaneTypes WHERE icaoName = ?", [icaoName])) ?? null;
}

async function findAll() {
	return all("SELECT icaoName, manufacturer FROM PlaneTypes ORDER BY icaoName");
}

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

