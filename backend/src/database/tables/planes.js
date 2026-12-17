module.exports = (db) => {
	db.exec(`
    CREATE TABLE IF NOT EXISTS Planes (
	    registration TEXT PRIMARY KEY,
	    type TEXT NOT NULL REFERENCES PlaneTypes(icaoName) ON DELETE RESTRICT
    )
  `);
};