module.exports = (db) => {
	db.exec(`
    CREATE TABLE IF NOT EXISTS PlaneType (
      icaoName  TEXT PRIMARY KEY,
	    manufacturer TEXT NOT NULL
    )
  `);
};