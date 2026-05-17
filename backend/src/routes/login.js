import { Router } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models.js";

const router = Router();

router.post("/", async (req, res) => {
	try {
		const { username, password } = req.body;
		if (!username || !password) {
			return res.status(400).json({ error: "Username and password are required" });
		}

		const user = await User.findOne({ username }).populate("officeId", "name");
		if (!user) {
			return res.status(401).json({ error: "Invalid username or password" });
		}

		const isMatch = await bcrypt.compare(password, user.password);
		if (!isMatch) {
			return res.status(401).json({ error: "Invalid username or password" });
		}

		const { password: _, ...userData } = user.toObject();
		res.json({ data: userData });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

export default router;
