import { Router } from "express";
import { Constituents_Data, AuditLog } from "../models.js";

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

function constituentName(c) {
	return [c.hoh_firstname, c.hoh_middlename, c.hoh_lastname, c.hoh_suffix].filter(Boolean).join(" ");
}

router.post("/", async (req, res) => {
	try {
		const data = await Constituents_Data.create(req.body);
		AuditLog.create({
			userId: req.headers["x-user-id"] || null,
			userName: req.headers["x-user-name"] || "Unknown",
			action: "CREATE",
			resource: "Constituent",
			resourceId: data._id,
			description: "Added constituent " + constituentName(data)
		}).catch(() => {});
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.put("/:id", async (req, res) => {
	try {
		const data = await Constituents_Data.findByIdAndUpdate(req.params.id, req.body, { new: true });
		AuditLog.create({
			userId: req.headers["x-user-id"] || null,
			userName: req.headers["x-user-name"] || "Unknown",
			action: "UPDATE",
			resource: "Constituent",
			resourceId: data._id,
			description: "Updated constituent " + constituentName(data)
		}).catch(() => {});
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.delete("/:id", async (req, res) => {
	try {
		const old = await Constituents_Data.findById(req.params.id);
		const data = await Constituents_Data.findByIdAndDelete(req.params.id);
		if (old) {
			AuditLog.create({
				userId: req.headers["x-user-id"] || null,
				userName: req.headers["x-user-name"] || "Unknown",
				action: "DELETE",
				resource: "Constituent",
				resourceId: req.params.id,
				description: "Deleted constituent " + constituentName(old)
			}).catch(() => {});
		}
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
