import { Router } from "express";
import bcrypt from "bcryptjs";
import { User, AuditLog } from "../models.js";

const router = Router();

router.get("/", async (req, res) => {
	try {
		const data = await User.find()
			.select("-password")
			.populate("officeId", "name")
			.sort({ createdAt: -1 });
		res.json({ data });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.post("/", async (req, res) => {
	try {
		const { password, ...rest } = req.body;
		const hashedPassword = await bcrypt.hash(password, 10);
		const data = await User.create({ ...rest, password: hashedPassword });
		AuditLog.create({
			userId: req.headers["x-user-id"] || null,
			userName: req.headers["x-user-name"] || "Unknown",
			action: "CREATE",
			resource: "User",
			resourceId: data._id,
			description: "Created user " + data.name + " (" + data.username + ")"
		}).catch(() => {});
		const { password: _, ...userData } = data.toObject();
		res.json({ data: userData });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
