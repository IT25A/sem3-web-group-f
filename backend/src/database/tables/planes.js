module.exports = (db) => {
	db.exec(`
    CREATE TABLE IF NOT EXISTS Planes (
	    registration TEXT PRIMARY KEY,
	    type TEXT NOT NULL REFERENCES PlaneType(icaoName) ON DELETE RESTRICT,
	    userId INTEGER NOT NULL REFERENCES Users(id) ON DELETE CASCADE
    )
  `);
};