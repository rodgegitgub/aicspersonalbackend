import { Router } from "express";
import { Budget } from "../models.js";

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
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.put("/:id", async (req, res) => {
	try {
		const data = await Budget.findByIdAndUpdate(req.params.id, req.body, { new: true });
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
