import mongoose from "mongoose";

// ═══════════════════════════════════════════════════════════════
// Budget — Budget Years (e.g. "AICS 2026")
// Stores fiscal year budget records with title, type, and year
// ═══════════════════════════════════════════════════════════════
const budgetSchema = new mongoose.Schema({
	title: { type: String, required: true },
	type: { type: String, required: true },
	year: { type: Number, required: true },
	status: { type: String, enum: ["Active", "Inactive"], default: "Active" }
}, { timestamps: true });

// ═══════════════════════════════════════════════════════════════
// AICS_Detail — Individual budget line items under a Budget
// Each detail is a specific fund allocation within a budget year
// ═══════════════════════════════════════════════════════════════
const aicsDetailSchema = new mongoose.Schema({
	budget_id: { type: mongoose.Schema.Types.ObjectId, ref: "Budget", required: true },
	code: { type: String, required: true },
	amount: { type: Number, required: true },
	description: { type: String, default: "" }
}, { timestamps: true });

// ═══════════════════════════════════════════════════════════════
// Office — Organizational units (e.g. City Mayor's Office)
// Stores office details and which subsidy types they support
// ═══════════════════════════════════════════════════════════════
const officeSchema = new mongoose.Schema({
	name: { type: String, required: true },
	financial: { type: Boolean, default: false },
	burial: { type: Boolean, default: false },
	medical: { type: Boolean, default: false }
}, { timestamps: true });

// ═══════════════════════════════════════════════════════════════
// Office_Distribution — Allocations from AICS details to offices
// Tracks how much of each budget line item is distributed to each office
// ═══════════════════════════════════════════════════════════════
const officeDistributionSchema = new mongoose.Schema({
	budget_id: { type: mongoose.Schema.Types.ObjectId, ref: "AICS_Detail", required: true },
	office_id: { type: mongoose.Schema.Types.ObjectId, ref: "Office", required: true },
	amount: { type: Number, required: true },
	description: { type: String, default: "" }
}, { timestamps: true });

// ═══════════════════════════════════════════════════════════════
// Subsidy — Subsidy assignments per office per budget year
// Records Financial/Burial/Medical subsidies given to an office
// ═══════════════════════════════════════════════════════════════
const subsidySchema = new mongoose.Schema({
	subsidyType: { type: String, required: true },
	amount: { type: Number, required: true },
	officeId: { type: mongoose.Schema.Types.ObjectId, ref: "Office", required: true },
	budgetId: { type: mongoose.Schema.Types.ObjectId, ref: "Budget", required: true }
}, { timestamps: true });

// ═══════════════════════════════════════════════════════════════
// Barangay — Reference list of barangays in Bislig City
// Used for constituent address records
// ═══════════════════════════════════════════════════════════════
const barangaySchema = new mongoose.Schema({
	name: { type: String, required: true }
}, { timestamps: true });

// ═══════════════════════════════════════════════════════════════
// Dependent (sub-document) — Family members of a household head
// Embedded within Constituents_Data documents
// ═══════════════════════════════════════════════════════════════
const dependentSchema = new mongoose.Schema({
	depend_lastname: { type: String, required: true },
	depend_firstname: { type: String, required: true },
	depend_middlename: { type: String, default: "" },
	depend_ext: { type: String, default: "" },
	depend_gender: { type: String, enum: ["Male", "Female"], required: true },
	depend_birthdate: { type: Date, required: true },
	depend_age: { type: Number },
	depend_relation: { type: String, required: true },
	depend_pwd: { type: Boolean, default: false }
}, { timestamps: true });

// ═══════════════════════════════════════════════════════════════
// Constituents_Data — Household head records with dependents
// Main registry for constituents with demographic info and address
// ═══════════════════════════════════════════════════════════════
const constituentsDataSchema = new mongoose.Schema({
	hoh_lastname: { type: String, required: true },
	hoh_firstname: { type: String, required: true },
	hoh_middlename: { type: String, default: "" },
	hoh_suffix: { type: String, default: "" },
	hoh_gender: { type: String, enum: ["Male", "Female"], required: true },
	hoh_birthdate: { type: Date, required: true },
	hoh_age: { type: Number },
	hoh_barangay_id: { type: mongoose.Schema.Types.ObjectId, ref: "Barangay", required: true },
	hoh_sitio: { type: String, default: "" },
	hoh_purok: { type: String, default: "" },
	hoh_street: { type: String, default: "" },
	hoh_pwd: { type: Boolean, default: false },
	hoh_deceased: { type: Boolean, default: false },
	hoh_dateofdeath: { type: Date },
	hoh_dependents: [dependentSchema]
}, { timestamps: true });

// ═══════════════════════════════════════════════════════════════
// Claim — Individual claims filed under a subsidy
// Links a patient/claimant (from constituents) to a specific subsidy
// ═══════════════════════════════════════════════════════════════
const claimSchema = new mongoose.Schema({
	officeID:     { type: mongoose.Schema.Types.ObjectId, ref: "Office" },
	budgetID:     { type: mongoose.Schema.Types.ObjectId, ref: "Budget" },
	subsidyID:    { type: mongoose.Schema.Types.ObjectId, ref: "Subsidy" },
	dateApplied:  { type: Date, required: true },
	patientID:    { type: mongoose.Schema.Types.ObjectId },
	claimantID:   { type: mongoose.Schema.Types.ObjectId },
	amountRequested: { type: Number, required: true },
	amountDisbursed: { type: Number, default: 0 },
	claimDate:    { type: Date },
	voucherNumber:{ type: String, default: "" }
}, { timestamps: true });

// ═══════════════════════════════════════════════════════════════
// User — System user accounts for the AICS application
// Stores login credentials and office assignment
// ═══════════════════════════════════════════════════════════════
const userSchema = new mongoose.Schema({
	name: { type: String, required: true },
	officeId: { type: mongoose.Schema.Types.ObjectId, ref: "Office" },
	status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
	username: { type: String, required: true, unique: true },
	password: { type: String, required: true }
}, { timestamps: true });

// ═══════════════════════════════════════════════════════════════
// AuditLog — Tracks all changes made by users
// Records who did what, when, and on which resource
// ═══════════════════════════════════════════════════════════════
const auditLogSchema = new mongoose.Schema({
	userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
	userName: { type: String },
	action: { type: String, enum: ["CREATE", "UPDATE", "DELETE"], required: true },
	resource: { type: String, required: true },
	resourceId: { type: mongoose.Schema.Types.ObjectId },
	description: { type: String, required: true },
	details: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

export const Budget = mongoose.model("Budget", budgetSchema);
export const AICS_Detail = mongoose.model("AICS_Detail", aicsDetailSchema);
export const Office = mongoose.model("Office", officeSchema);
export const Office_Distribution = mongoose.model("Office_Distribution", officeDistributionSchema);
export const Subsidy = mongoose.model("Subsidy", subsidySchema);
export const Barangay = mongoose.model("Barangay", barangaySchema);
export const Constituents_Data = mongoose.model("Constituents_Data", constituentsDataSchema);
export const Claim = mongoose.model("Claim", claimSchema);
export const User = mongoose.model("User", userSchema);
export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
