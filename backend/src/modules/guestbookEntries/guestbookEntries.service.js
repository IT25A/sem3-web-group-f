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
 * Returns all guestbook entries, optionally filtered by plane registration.
 * @param planeRegistration
 * @returns Promise of a list of entries
 */
async function findAll(planeRegistration) {
	const where = planeRegistration ? " WHERE planeRegistration = ?" : "";
	const params = planeRegistration ? [planeRegistration] : [];
	return all(
		`SELECT id, content, userId, date, flightNumber, planeRegistration
		 FROM GuestbookEntries${where} ORDER BY date DESC, id DESC`,
		params
	);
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

module.exports = { createEntry, findAll, deleteEntry, InvalidReferenceError };