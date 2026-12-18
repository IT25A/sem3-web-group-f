module.exports = (db) => {
	db.exec(`
    CREATE TABLE IF NOT EXISTS GuestbookEntries (
	    id INTEGER PRIMARY KEY AUTOINCREMENT,
	    content TEXT NOT NULL,
	    userId INTEGER NOT NULL REFERENCES Users(id) ON DELETE CASCADE,
	    date TEXT NOT NULL,
	    flightNumber TEXT,
      planeRegistration TEXT NOT NULL REFERENCES Planes(registration) ON DELETE CASCADE
    )
  `);
};