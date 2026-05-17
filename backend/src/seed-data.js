import { connectDB } from "./db.js";
import { Budget, AICS_Detail, Office, Office_Distribution, Subsidy, Barangay, Constituents_Data, Claim } from "./models.js";
import bcrypt from "bcryptjs";
import { User } from "./models.js";

const BARANGAYS = [
	"Barangay 1 (Pob.)", "Barangay 2 (Pob.)", "Barangay 3 (Pob.)", "Barangay 4 (Pob.)",
	"Barangay 5 (Pob.)", "Barangay 6 (Pob.)", "Barangay 7 (Pob.)", "Barangay 8 (Pob.)",
	"Barangay 9 (Pob.)", "Barangay 10 (Pob.)", "Barangay 11 (Pob.)", "Barangay 12 (Pob.)",
	"Bislig Heights", "Budling", "Calumadan", "Cogon", "Comawas", "Lahi", "Lico",
	"Lumban", "Mabog", "Maharlika", "Patrocinio", "San Rafael"
];

const OFFICES = [
	{ name: "City Mayors Office", financial: true, burial: true, medical: true },
	{ name: "Office of the Senior Citizen", financial: true, burial: true, medical: false }
];

async function seed() {
	await connectDB();

	// Clear existing data
	await Promise.all([
		Barangay.deleteMany({}),
		Office.deleteMany({}),
		Budget.deleteMany({}),
		AICS_Detail.deleteMany({}),
		Office_Distribution.deleteMany({}),
		Subsidy.deleteMany({}),
		Constituents_Data.deleteMany({}),
		Claim.deleteMany({})
	]);

	// Barangays
	const barangays = await Barangay.insertMany(BARANGAYS.map(name => ({ name })));
	console.log(`Inserted ${barangays.length} barangays`);

	// Offices
	const offices = await Office.insertMany(OFFICES);
	console.log(`Inserted ${offices.length} offices`);

	// Budget
	const budget = await Budget.create({
		title: "AICS",
		type: "AICS Budget",
		year: 2025,
		status: "Active"
	});
	console.log("Inserted budget year 2025");

	// Subsidy (Medical, 10000)
	const subsidy = await Subsidy.create({
		subsidyType: "Medical",
		amount: 10000,
		officeId: offices[0]._id,
		budgetId: budget._id
	});
	console.log("Inserted medical subsidy (10,000)");

	// Ensure admin user exists with hashed password
	const existingAdmin = await User.findOne({ username: "admin" });
	if (!existingAdmin) {
		const hashed = await bcrypt.hash("admin123", 10);
		await User.create({
			name: "System Administrator",
			status: "Active",
			username: "admin",
			password: hashed
		});
		console.log('Created admin user — username: "admin", password: "admin123"');
	} else {
		const isHashed = existingAdmin.password.startsWith("$2a$") || existingAdmin.password.startsWith("$2b$");
		if (!isHashed) {
			existingAdmin.password = await bcrypt.hash(existingAdmin.password, 10);
			await existingAdmin.save();
			console.log("Migrated admin password to bcrypt");
		}
		console.log("Admin user already exists");
	}

	console.log("\nSeed complete!");
	console.log("Login with: admin / admin123");
	process.exit(0);
}

seed().catch((err) => {
	console.error("Seed failed:", err);
	process.exit(1);
});
