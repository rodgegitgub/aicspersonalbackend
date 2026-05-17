import { Router } from "express";
import { AuditLog } from "../models.js";

const router = Router();

router.get("/", async (req, res) => {
	try {
		const { userId, action, resource, page = 1, limit = 50 } = req.query;
		const filter = {};
		if (userId) filter.userId = userId;
		if (action) filter.action = action;
		if (resource) filter.resource = resource;

		const skip = (Number(page) - 1) * Number(limit);
		const [data, total] = await Promise.all([
			AuditLog.find(filter)
				.sort({ createdAt: -1 })
				.skip(skip)
				.limit(Number(limit))
				.lean(),
			AuditLog.countDocuments(filter)
		]);

		res.json({ data, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
