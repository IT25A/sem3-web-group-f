require("dotenv").config({ path: require("path").resolve(__dirname, "../../.env") });
const db = require("./database");
const express = require("express");
const session = require("express-session")
const cors = require("cors");
const usersRouter = require("./modules/users/users.router");
const authRouter = require("./modules/auth/auth.router");
const planeTypeRouter = require("./modules/planeType/planeType.router");
const planesRouter = require("./modules/planes/planes.router");
const guestbookRouter = require("./modules/guestbookEntries/guestbookEntries.router");

const app = express();

app.use(express.json());
app.use(session({
	secret: process.env.SESSION_SECRET,
	resave: false,
	saveUninitialized: false,
	cookie: { httpOnly: true, sameSite: "lax", maxAge: 1000 * 60 * 60 * 24 },
}));
app.use(express.urlencoded({ extended: false }));
app.use(cors());

app.use("/api/users", usersRouter);
app.use("/api/auth", authRouter);
app.use("/api/planeType", planeTypeRouter);
app.use("/api/planes", planesRouter);
app.use("/api/guestbookEntries", guestbookRouter);

app.get("/api/health", async (_req, res) => {
	try {
		await db.run("SELECT 1");
		res.json({ status: "ok" });
	} catch (err) {
		console.error("Database health check failed:", err);
		res.status(500).json({ status: "error", message: "Database health check failed" });
	}
});

module.exports = app;
