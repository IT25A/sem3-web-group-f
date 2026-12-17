module.exports = (db) => {
	db.exec(`
    CREATE TABLE IF NOT EXISTS PlaneType (
      icaoName  TEXT PRIMARY KEY,
	    maufacturer TEXT NOT NULL
    )
  `);
};