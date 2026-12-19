const { Router } = require("express");
const service = require("./guestbookEntries.service");

const router = Router();

function inputFlightNumber(value) {
	if (value == null || value === "") return { ok: true, value: null };
	if (typeof value !== "string" || value.trim().length > 10) return { ok: false };
	const flightNumber = value.trim().toUpperCase();
	return { ok: true, value: flightNumber || null };
}

router.post("/", async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "User not logged in" });
	}

	const { content, flightNumber, planeRegistration } = req.body ?? {};
	const text = typeof content === "string" ? content.trim() : "";
	const flight = inputFlightNumber(flightNumber);
	const registration =
		typeof planeRegistration === "string" ? planeRegistration.trim().toUpperCase() : "";

	if (!text || !flight.ok || !registration || registration.length > 6) {
		return res.status(400).json({
			error: "Content and planeRegistration are required; flightNumber must be a string (max 10 chars)"
		});
	}
	try {
		const entry = await service.createEntry({
			content: text,
			userId: req.session.userId,
			flightNumber: flight.value,
			planeRegistration: registration
		});
		res.status(201).json(entry);
	}
	catch (err) {
		if (err instanceof service.InvalidReferenceError) {
			return res.status(400).json({ error: err.message });
		}
		console.error("Create entry error:", err);
		res.status(500).json({ error: "Failed to create entry" });
	}
});

router.get("/", async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "User not logged in" });
	}

	try {
		const planeRegistration = req.query.planeRegistration;
		if (planeRegistration !== undefined && typeof planeRegistration !== "string") {
			return res.status(400).json({ error: "planeRegistration must be a string" });
		}
		const entry = await service.findAll(
			typeof planeRegistration === "string" ? planeRegistration.trim().toUpperCase() : undefined
		);
		res.status(200).json(entry);
	}
	catch (err) {
		console.error("List entries error:", err);
		res.status(500).json({ error: "Failed to get entries" });
	}
});

router.get("/user/:userId", async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "User not logged in" });
	}

	try {
		const entry = await service.findByUser(Number(req.params.userId));
		res.status(200).json(entry);
	}
	catch (err) {
		console.error("List user entries error:", err);
		res.status(500).json({ error: "Failed to get entries" });
	}
});

router.get("/:id", async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "User not logged in" });
	}

	try {
		const entry = await service.findById(Number(req.params.id));
		if (!entry) {
			return res.status(404).json({ error: "Entry not found" });
		}
		res.json(entry);
	}
	catch (err) {
		console.error("Get entry error:", err);
		res.status(500).json({ error: "Failed to get entry" });
	}
});

router.put("/:id", async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "User not logged in" });
	}

	const { content, flightNumber } = req.body ?? {};
	const text = typeof content === "string" ? content.trim() : "";
	const flight = inputFlightNumber(flightNumber);

	if (!text || !flight.ok) {
		return res.status(400).json({ error: "Content is required, flightNumber must be a string (max 10 chars)" });
	}
	try {
		const result = await service.updateEntry({
			id: Number(req.params.id), userId: req.session.userId, content: text, flightNumber: flight.value,
		});
		if (result.changes === 0) {
			return res.status(404).json({ error: "Entry not found" });
		}
		res.status(200).json({ success: true });
	}
	catch (err) {
		console.error("Update entry error:", err);
		res.status(500).json({ error: "Failed to update entry" });
	}
});

router.delete("/:id", async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "User not logged in" });
	}

	try {
		const result = await service.deleteEntry({ id: Number(req.params.id), userId: req.session.userId });
		if (result.changes === 0) {
			return res.status(404).json({ error: "Entry not found" });
		}
		res.status(200).json({ success: true });
	}
	catch (err) {
		console.error("Delete entry error:", err);
		res.status(500).json({ error: "Failed to delete entry" });
	}
});

module.exports = router;