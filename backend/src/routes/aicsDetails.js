import { Router } from "express";
import { AICS_Detail } from "../models.js";

const router = Router();

router.get("/", async (req, res) => {
	try {
		const data = await AICS_Detail.find().sort({ createdAt: -1 });
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.post("/", async (req, res) => {
	try {
		const data = await AICS_Detail.create(req.body);
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.delete("/:id", async (req, res) => {
	try {
		const data = await AICS_Detail.findByIdAndDelete(req.params.id);
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
