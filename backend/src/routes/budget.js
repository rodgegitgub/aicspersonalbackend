import { Router } from "express";
import { Budget, AuditLog } from "../models.js";

const router = Router();

router.get("/", async (req, res) => {
	try {
		const data = await Budget.find().sort({ year: -1 });
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.post("/", async (req, res) => {
	try {
		const data = await Budget.create(req.body);
		AuditLog.create({
			userId: req.headers["x-user-id"] || null,
			userName: req.headers["x-user-name"] || "Unknown",
			action: "CREATE",
			resource: "Budget",
			resourceId: data._id,
			description: "Created budget " + data.title + " " + data.year
		}).catch(() => {});
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.put("/:id", async (req, res) => {
	try {
		const data = await Budget.findByIdAndUpdate(req.params.id, req.body, { new: true });
		AuditLog.create({
			userId: req.headers["x-user-id"] || null,
			userName: req.headers["x-user-name"] || "Unknown",
			action: "UPDATE",
			resource: "Budget",
			resourceId: data._id,
			description: "Updated budget " + data.title + " " + data.year + " (" + data.status + ")"
		}).catch(() => {});
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
