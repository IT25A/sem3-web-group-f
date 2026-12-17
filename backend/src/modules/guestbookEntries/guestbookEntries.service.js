const { run, get, all } = require("../../database");

class InvalidUserError extends Error {}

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

async function findById(id) {
	return await get(
			"SELECT id, content, userId, date, flightNumber FROM GuestbookEntries WHERE id = ?", [id]);
}

async function findAll() {
	return all(
			"SELECT id, content, userId, date, flightNumber FROM GuestbookEntries ORDER BY date DESC, id DESC");
}

async function findByUser(userId) {
	return all(
			"SELECT id, content, userId, date, flightNumber FROM GuestbookEntries WHERE userId = ? ORDER BY date DESC, id DESC", [userId]);
}

async function updateEntry({ id, userId, content, flightNumber }) {
	const { changes } = await run(
			"UPDATE GuestbookEntries SET content = ?, flightNumber = ? WHERE id = ? AND userId = ?",
			[content, flightNumber, id, userId]);
	return { id, changes };
}

async function deleteEntry({ id, userId }) {
	const { changes } = await run("DELETE FROM GuestbookEntries WHERE id = ? AND userId = ?", [id, userId]);
	return { id, changes };
}

module.exports = { createEntry, findById, findAll, findByUser, updateEntry, deleteEntry, InvalidUserError };