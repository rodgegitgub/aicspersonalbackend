import { Router } from "express";
import { Claim, AuditLog } from "../models.js";

const router = Router();

router.get("/", async (req, res) => {
	try {
		const data = await Claim.find().populate("subsidyID").sort({ createdAt: -1 });
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.post("/", async (req, res) => {
	try {
		const data = await Claim.create(req.body);
		AuditLog.create({
			userId: req.headers["x-user-id"] || null,
			userName: req.headers["x-user-name"] || "Unknown",
			action: "CREATE",
			resource: "Claim",
			resourceId: data._id,
			description: "Created a new claim"
		}).catch(() => {});
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
