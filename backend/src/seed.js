import bcrypt from "bcryptjs";
import { connectDB } from "./db.js";
import { User, Office } from "./models.js";

async function seed() {
	await connectDB();

	const office = await Office.findOne();
	const officeId = office?._id ?? undefined;

	const count = await User.countDocuments();
	if (count > 0) {
		console.log(`Found ${count} existing user(s). Migrating plain-text passwords...`);
		const users = await User.find();
		for (const user of users) {
			const isAlreadyHashed = user.password.startsWith("$2a$") || user.password.startsWith("$2b$");
			if (!isAlreadyHashed) {
				user.password = await bcrypt.hash(user.password, 10);
				if (!user.officeId && officeId) user.officeId = officeId;
				await user.save();
				console.log(`  Migrated: ${user.username}`);
			}
		}
		console.log("Migration complete.");
	} else {
		const hashedPassword = await bcrypt.hash("admin123", 10);
		await User.create({
			name: "System Administrator",
			officeId,
			status: "Active",
			username: "admin",
			password: hashedPassword
		});
		console.log('Created default admin user — username: "admin", password: "admin123"');
	}

	console.log("Done.");
	process.exit(0);
}

seed().catch((err) => {
	console.error("Seed failed:", err);
	process.exit(1);
});
