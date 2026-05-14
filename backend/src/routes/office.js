import { Router } from "express";
import { Office } from "../models.js";

const router = Router();

router.get("/", async (req, res) => {
	try {
		const data = await Office.find().sort({ name: 1 });
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.post("/", async (req, res) => {
	try {
		const data = await Office.create(req.body);
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.delete("/:id", async (req, res) => {
	try {
		const data = await Office.findByIdAndDelete(req.params.id);
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
