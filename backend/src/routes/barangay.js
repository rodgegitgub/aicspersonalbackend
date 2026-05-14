import { Router } from "express";
import { Barangay } from "../models.js";

const router = Router();

router.get("/", async (req, res) => {
	try {
		const data = await Barangay.find().sort({ name: 1 });
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.post("/", async (req, res) => {
	try {
		const data = await Barangay.create(req.body);
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.delete("/:id", async (req, res) => {
	try {
		const data = await Barangay.findByIdAndDelete(req.params.id);
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
