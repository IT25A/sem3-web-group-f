const { run, get, all } = require("../../database");

class InvalidReferenceError extends Error {}

/**
 * Inserts a guestbook entry.
 * @param data the payload
 * @param data.content the message the user provided
 * @returns promise of the created entry
 */
async function createEntry({ content, userId, flightNumber, planeRegistration }) {
	const date = new Date().toISOString().slice(0, 10);
	try {
		const { lastID } = await run(
			"INSERT INTO GuestbookEntries (content, userId, date, flightNumber, planeRegistration) VALUES (?, ?, ?, ?, ?)",
			[content, userId, date, flightNumber, planeRegistration]
		);
		return { id: lastID, content, userId, date, flightNumber, planeRegistration };
	} catch (err) {
		if (err.message.includes("FOREIGN KEY constraint failed")) {
			throw new InvalidReferenceError("User or plane does not exist");
		}
		throw err;
	}
}

/**
 * Returns a specific entry identified by id
 * @param id
 * @returns promise of the specific entry
 */
async function findById(id) {
	return await get(
			"SELECT id, content, userId, date, flightNumber, planeRegistration FROM GuestbookEntries WHERE id = ?", [id]);
}

/**
 * Returns all guestbook entries, optionally filtered by plane registration.
 * @param planeRegistration
 * @returns Promise of a list of entries
 */
async function findAll(planeRegistration) {
	const where = planeRegistration ? " WHERE g.planeRegistration = ?" : "";
	const params = planeRegistration ? [planeRegistration] : [];
	return all(
			`SELECT g.id, g.content, g.userId, u.username, g.date, g.flightNumber, g.planeRegistration
			 FROM GuestbookEntries g JOIN Users u ON u.id = g.userId${where}
			 ORDER BY g.date DESC, g.id DESC`,
			params
	);
}

/**
 * Returns all entries of a specific user
 * @param userId
 * @returns promise of list of user entries
 */
async function findByUser(userId) {
	return all(
		"SELECT id, content, userId, date, flightNumber, planeRegistration FROM GuestbookEntries WHERE userId = ? ORDER BY date DESC, id DESC",
		[userId]
	);
}


/**
 * Updates a GuestbookEntry
 * @param param0
 * @param param0.id
 * @param param0.userId
 * @param param0.content
 * @param param0.flightNumber
 * @returns promise of the changes and the ID of the changed entry
 */
async function updateEntry({ id, userId, content, flightNumber }) {
	const { changes } = await run(
			"UPDATE GuestbookEntries SET content = ?, flightNumber = ? WHERE id = ? AND userId = ?",
			[content, flightNumber, id, userId]);
	return { id, changes };
}

/**
 * Deletes an entry identified by id
 * @param param0
 * @param param0.id
 * @param param0.userId
 * @returns promise of the ID of the deleted entry and the number of changes
 */
async function deleteEntry({ id, userId }) {
	const { changes } = await run("DELETE FROM GuestbookEntries WHERE id = ? AND userId = ?", [id, userId]);
	return { id, changes };
}

module.exports = { createEntry, findById, findAll, findByUser, updateEntry, deleteEntry, InvalidReferenceError };