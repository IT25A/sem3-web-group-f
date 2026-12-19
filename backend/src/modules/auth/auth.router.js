const { Router } = require("express");
const service = require("../users/users.service");

const router = Router();

router.post("/login",  async(req, res) => {
	const { username, password } = req.body ?? {};
	const name = typeof username === "string" ? username.trim() : "";
	if (!name || typeof password !== "string" || !password) {
		return res.status(400).json({ error: "Username and password are required" });
	}
	try {
		const user = await service.verifyCredentials(name, password);
		req.session.regenerate((err) => {
			if (err) return res.status(500).json({ error: "Login failed" });
			req.session.userId = user.id;
			res.json(user);
		});
	}
	catch (err) {
		if (err instanceof service.InvalidCredentialsError) {
			return res.status(401).json({ error: err.message });
		}
		console.error("Login error:", err);
		res.status(500).json({ error: "Login failed" });
	}
})

router.post("/logout", (req, res) => {
	req.session.destroy((err) => {
		if (err) return res.status(500).json({ error: "Unable to logout user" });
		res.clearCookie("connect.sid");
		res.json({ success: true });
	})
})

router.get("/session", async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "no user logged in" });
	}
	try {
		const user = await service.findById(req.session.userId);
		if (!user) {
			return res.status(401).json({error: "No user logged in"});
		}
		res.json(user);
	} catch (err) {
			res.status(500).json({ error: "Failed to load session"});
	}
})

module.exports = router;