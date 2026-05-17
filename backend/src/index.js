import express from "express";
import cors from "cors";
import { connectDB } from "./db.js";
import budgetRoutes from "./routes/budget.js";
import aicsDetailsRoutes from "./routes/aicsDetails.js";
import officeRoutes from "./routes/office.js";
import officeDistributionRoutes from "./routes/officeDistribution.js";
import subsidyRoutes from "./routes/subsidy.js";
import barangayRoutes from "./routes/barangay.js";
import constituentsDataRoutes from "./routes/constituentsData.js";
import claimRoutes from "./routes/claim.js";
import userRoutes from "./routes/user.js";
import loginRoutes from "./routes/login.js";
import auditRoutes from "./routes/audit.js";
import bcrypt from "bcryptjs";
import { User } from "./models.js";

const app = express();
const PORT = 2036;

app.use(cors());
app.use(express.json());

app.use("/aics-sys/api/budget", budgetRoutes);
app.use("/aics-sys/api/budgetAicsDetails", aicsDetailsRoutes);
app.use("/aics-sys/api/office", officeRoutes);
app.use("/aics-sys/api/officeDistribution", officeDistributionRoutes);
app.use("/aics-sys/api/subsidy", subsidyRoutes);
app.use("/aics-sys/api/barangay", barangayRoutes);
app.use("/aics-sys/api/constituents-data", constituentsDataRoutes);
app.use("/aics-sys/api/claim", claimRoutes);
app.use("/aics-sys/api/user", userRoutes);
app.use("/aics-sys/api/login", loginRoutes);
app.use("/aics-sys/api/audit", auditRoutes);

app.get("/", (req, res) => {
	res.json({ status: "AICS Local Backend running" });
});

async function start() {
	await connectDB();

	const userCount = await User.countDocuments();
	if (userCount === 0) {
		const hashed = await bcrypt.hash("admin123", 10);
		await User.create({
			name: "System Administrator",
			status: "Active",
			username: "admin",
			password: hashed
		});
		console.log('::: Created default admin user — username: "admin", password: "admin123"');
	}

	app.listen(PORT, () => {
		console.log(`AICS backend listening on http://localhost:${PORT}`);
	});
}

start().catch((err) => {
	console.error("Failed to start server:", err);
	process.exit(1);
});
