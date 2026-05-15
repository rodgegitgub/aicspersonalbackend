import { Router } from "express";
import { User } from "../models.js";

const router = Router();

router.get("/", async (req, res) => {
	try {
		const data = await User.find().populate("officeId", "name").sort({ createdAt: -1 });
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.post("/", async (req, res) => {
	try {
		const data = await User.create(req.body);
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
