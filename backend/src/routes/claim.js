import { Router } from "express";
import { Claim } from "../models.js";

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
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
