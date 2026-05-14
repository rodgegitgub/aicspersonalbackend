import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema({
	title: { type: String, required: true },
	type: { type: String, required: true },
	year: { type: Number, required: true }
}, { timestamps: true });

const aicsDetailSchema = new mongoose.Schema({
	budget_id: { type: mongoose.Schema.Types.ObjectId, ref: "Budget", required: true },
	code: { type: String, required: true },
	amount: { type: Number, required: true },
	description: { type: String, default: "" }
}, { timestamps: true });

const officeSchema = new mongoose.Schema({
	name: { type: String, required: true },
	financial: { type: Boolean, default: false },
	burial: { type: Boolean, default: false },
	medical: { type: Boolean, default: false }
}, { timestamps: true });

const officeDistributionSchema = new mongoose.Schema({
	budget_id: { type: mongoose.Schema.Types.ObjectId, ref: "AICS_Detail", required: true },
	office_id: { type: mongoose.Schema.Types.ObjectId, ref: "Office", required: true },
	amount: { type: Number, required: true },
	description: { type: String, default: "" }
}, { timestamps: true });

const subsidySchema = new mongoose.Schema({
	subsidyType: { type: String, required: true },
	amount: { type: Number, required: true },
	officeId: { type: mongoose.Schema.Types.ObjectId, ref: "Office", required: true },
	budgetId: { type: mongoose.Schema.Types.ObjectId, ref: "Budget", required: true }
}, { timestamps: true });

const barangaySchema = new mongoose.Schema({
	name: { type: String, required: true }
}, { timestamps: true });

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

export const Budget = mongoose.model("Budget", budgetSchema);
export const AICS_Detail = mongoose.model("AICS_Detail", aicsDetailSchema);
export const Office = mongoose.model("Office", officeSchema);
export const Office_Distribution = mongoose.model("Office_Distribution", officeDistributionSchema);
export const Subsidy = mongoose.model("Subsidy", subsidySchema);
export const Barangay = mongoose.model("Barangay", barangaySchema);
export const Constituents_Data = mongoose.model("Constituents_Data", constituentsDataSchema);
