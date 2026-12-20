
const { Router } = require("express");
const service = require("./planeType.service");

const router = Router();

router.post("/",  async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "User not logged in" });
	}

	const { icaoName, manufacturer } = req.body ?? {};
	const code = typeof icaoName === "string" ? icaoName.trim().toUpperCase() : "";
	const maker = typeof manufacturer === "string" ? manufacturer.trim() : "";

	if (!code || code.length > 4 || !maker) {
		return res.status(400).json({ error: "IcaoName (max 4 chars) and manufacturer are required" });
	}
	try {
		const type = await service.createPlaneType({ icaoName: code, manufacturer: maker, userId: req.session.userId });
		res.status(201).json(type);
	}
	catch (err) {
		if (err instanceof service.ConflictError) {
			return res.status(409).json({ error: err.message });
		}
		console.error("Create plane type error:", err);
		res.status(500).json({ error: "Failed to create plane type" });
	}
});

router.get("/", async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "User not logged in" });
	}

	try {
		const planeType = await service.findAll();
		res.status(200).json(planeType);
	}
	catch (err) {
		console.error("List all plane types error:", err);
		res.status(500).json({ error: "Failed to get plane types" });
	}
});

router.get("/:icaoName", async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "User not logged in" });
	}

	try {
		const type = await service.findByIcaoName(req.params.icaoName.toUpperCase());
		if (!type) {
			return res.status(404).json({ error: "Plane type not found" });
		}
		res.status(200).json(type);
	}
	catch (err) {
		console.error("Get plane type error:", err);
		res.status(500).json({ error: "Failed to get plane type" });
	}
});

router.delete("/:icaoName", async (req, res) => {
	if (!req.session.userId) {
		return res.status(401).json({ error: "User not logged in" });
	}

	try {
		const result = await service.deletePlaneType(req.params.icaoName.toUpperCase(), req.session.userId);
		if (result.changes === 0) {
			return res.status(404).json({ error: "Plane type not found" });
		}
		res.status(200).json({ success: true });
	}
	catch (err) {
		if (err instanceof service.InUseError) {
			return res.status(409).json({ error: err.message });
		}
		if (err instanceof service.ForbiddenError) {
			return res.status(403).json({ error: err.message });
		}
		console.error("Delete plane type error:", err);
		res.status(500).json({ error: "Failed to delete plane type" });
	}
});

module.exports = router;