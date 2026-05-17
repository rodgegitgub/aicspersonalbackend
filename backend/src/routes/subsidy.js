import { Router } from "express";
import { Subsidy, AuditLog } from "../models.js";

const router = Router();

router.get("/", async (req, res) => {
	try {
		const data = await Subsidy.find().sort({ createdAt: -1 });
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.post("/", async (req, res) => {
	try {
		const data = await Subsidy.create(req.body);
		AuditLog.create({
			userId: req.headers["x-user-id"] || null,
			userName: req.headers["x-user-name"] || "Unknown",
			action: "CREATE",
			resource: "Subsidy",
			resourceId: data._id,
			description: "Assigned " + data.subsidyType + " subsidy of " + data.amount
		}).catch(() => {});
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.delete("/:id", async (req, res) => {
	try {
		const data = await Subsidy.findByIdAndDelete(req.params.id);
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
