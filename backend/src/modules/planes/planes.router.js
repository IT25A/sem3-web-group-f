const { Router } = require("express");
const service = require("./planes.service");

const router = Router();

router.post("/", async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "User not logged in" });
	}

	const { registration, type } = req.body ?? {};
	const reg = typeof registration === "string" ? registration.trim().toUpperCase() : "";
	const typeCode = typeof type === "string" ? type.trim().toUpperCase() : "";

	if (!reg || reg.length > 6 || !typeCode) {
		return res.status(400).json({ error: "Registration (max 6 characters) and type are required" });
	}
	try {
		const plane = await service.createPlane({ registration: reg, type: typeCode, userId: req.session.userId });
		res.status(201).json(plane);
	}
	catch (err) {
		if (err instanceof service.ConflictError) {
			return res.status(409).json({ error: err.message });
		}
		if (err instanceof service.InvalidTypeError) {
			return res.status(400).json({ error: err.message });
		}
		console.error("Create plane error:", err);
		res.status(500).json({ error: "Failed to create plane" });
	}
});

router.get("/", async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "User not logged in" });
	}

	try {
		const planes = await service.findAll();
		res.status(200).json(planes);
	}
	catch (err) {
		console.error("List planes error:", err);
		res.status(500).json({ error: "Failed to get planes" });
	}
});

router.get("/:registration", async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "User not logged in" });
	}

	try {
		const plane = await service.findByRegistration(req.params.registration.toUpperCase());
		if (!plane) {
			return res.status(404).json({ error: "Plane not found" });
		}
		res.json(plane);
	}
	catch (err) {
		console.error("Get plane error:", err);
		res.status(500).json({ error: "Failed to get plane" });
	}
});

router.delete("/:registration",  async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "User not logged in" });
	}

	try {
		const result = await service.deletePlane(req.params.registration.toUpperCase(), req.session.userId);
		if (result.changes === 0) {
			return res.status(404).json({ error: "Plane not found" });
		}
		res.status(200).json({ success: true });
	}
	catch (err) {
		if (err instanceof service.ForbiddenError) {
			return res.status(403).json({ error: err.message });
		}
		console.error("Delete plane error:", err);
		res.status(500).json({ error: "Failed to delete plane" });
	}
});

module.exports = router;