const bcrypt = require('bcrypt');
const { run, get, all } = require("../../database");

class ConflictError extends Error {}
class InvalidCredentialsError extends Error {}

/**
 * Creates a User with encrypted password
 * @param param0
 * @param param0.username
 * @param param0.email
 * @param param0.password
 * @returns promise with created user
 */
async function createUser({ username, email, password }) {
	const hashedPassword = bcrypt.hashSync(password, 10);
	try {
		const {lastID} = await run("INSERT INTO Users (username, email, password) VALUES (?, ?, ?)",
				[username, email, hashedPassword]);
		return { id: lastID, username, email };
	} catch (err) {
		if (err.message.includes("UNIQUE constraint failed")) {
			throw new ConflictError("Username or email already taken");
		}
		throw err;
	}
}

/**
 * Returns a single User by ID for verification
 * @param id
 * @returns promise with a single user
 */
async function findById(id) {
	return get("SELECT id, username, email FROM Users WHERE id = ?", [id]);
}

/**
 * Verifies valid user login
 * @param username
 * @param password
 * @returns promise with data of logged in user
 */
async function verifyCredentials(username, password) {
	const user = await get("SELECT id, username, email, password FROM Users WHERE USERNAME = ?", [username])
	if (!user || !bcrypt.compareSync(password, user.password)) {
		throw new InvalidCredentialsError("Username or password invalid");
	}
	return { id: user.id, username: user.username, email: user.email };
}

/**
 * Deletes a user
 * @param id
 * @returns promise with ID of deleted user and number of changes
 */
async function deleteUser( id ) {
		const {changes} = await run("DELETE FROM Users WHERE id = ?",
				[id]);
		return {id, changes};
}

/**
 * Updates username
 * @param name
 * @param id
 * @returns promise with ID of changed entry and number of changes
 */
async function updateName(name, id) {
	try {
		const { changes } = await run("UPDATE Users SET username = ? WHERE id = ?", [name, id]);
		return { id, changes, name };
	} catch (err) {
		if (err.message.includes("UNIQUE constraint failed")) {
			throw new ConflictError("Username already taken");
		}
		throw err;
	}
}

module.exports = {createUser, ConflictError, findById, verifyCredentials, InvalidCredentialsError, deleteUser, updateName};
