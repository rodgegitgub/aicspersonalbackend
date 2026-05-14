import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, "..", "data");

let mongoServer;

export async function connectDB() {
	// Ensure data directory exists
	if (!fs.existsSync(DB_PATH)) {
		fs.mkdirSync(DB_PATH, { recursive: true });
	}
	// Clean stale lock file if previous instance crashed
	const lockFile = path.join(DB_PATH, "mongod.lock");
	if (fs.existsSync(lockFile)) {
		try { fs.unlinkSync(lockFile); } catch {}
	}

	mongoServer = await MongoMemoryServer.create({
		instance: {
			port: 27018,
			dbName: "aics",
			dbPath: DB_PATH,
			storageEngine: "wiredTiger"
		}
	});
	const uri = mongoServer.getUri();
	await mongoose.connect(uri);
	console.log("Connected to persistent MongoDB at", uri);
	console.log("Data stored at:", DB_PATH);
}

export async function disconnectDB() {
	await mongoose.disconnect();
	if (mongoServer) await mongoServer.stop();
}
