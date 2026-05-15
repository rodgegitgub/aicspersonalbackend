import { Router } from "express";
import { Constituents_Data } from "../models.js";

const router = Router();

router.get("/", async (req, res) => {
	try {
		const data = await Constituents_Data.find().populate("hoh_barangay_id").sort({ createdAt: -1 });
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.get("/:id", async (req, res) => {
	try {
		const data = await Constituents_Data.findById(req.params.id);
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.post("/", async (req, res) => {
	try {
		const data = await Constituents_Data.create(req.body);
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.put("/:id", async (req, res) => {
	try {
		const data = await Constituents_Data.findByIdAndUpdate(req.params.id, req.body, { new: true });
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.delete("/:id", async (req, res) => {
	try {
		const data = await Constituents_Data.findByIdAndDelete(req.params.id);
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
