const { run, get, all } = require("../../database");

class InvalidUserError extends Error {}

/**
 * Inserts a 'GuestbookEntry' into the atabase
 * @param data the payload
 * @param data.content the message the user provided
 * @returns promise of the created entry
 */
async function createEntry({ content, userId, flightNumber }) {
	const date = new Date().toISOString().slice(0, 10);
	try {
		const { lastID } = await run("INSERT INTO GuestbookEntries (content, userId, date, flightNumber) VALUES (?, ?, ?, ?)",
				[content, userId, date, flightNumber]);
		return { id: lastID, content, userId, date, flightNumber };
	} catch (err) {
		if (err.message.includes("FOREIGN KEY constraint failed")) {
			throw new InvalidUserError("User does not exist");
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
			"SELECT id, content, userId, date, flightNumber FROM GuestbookEntries WHERE id = ?", [id]);
}

/**
 * Returns all Guestbook entries for a plane
 * @param registration
 * @returns Promise of a list of entries for a specific plane
 */
async function findAll(registration) {
	return all(
			"SELECT id, content, userId, date, flightNumber FROM GuestbookEntries WHERE planeRegistration = ? ORDER BY date DESC, id DESC");
}

/**
 * Returns all entries of a specific user
 * @param userId
 * @returns promise of list of user entries
 */
async function findByUser(userId) {
	return all(
			"SELECT id, content, userId, date, flightNumber FROM GuestbookEntries WHERE userId = ? ORDER BY date DESC, id DESC", [userId]);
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

module.exports = { createEntry, findById, findAll, findByUser, updateEntry, deleteEntry, InvalidUserError };