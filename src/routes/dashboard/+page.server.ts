import { getBudgetYears, getAicsDetails, getOffices, getOfficeDistributions, createAicsDetail, createBudgetYear, createOfficeDistribution, clearBudgetYears, clearAicsDetails, clearOffices } from "$lib/server/db";

export async function load() {
	try {
		const [budgetYears, aicsDetails, offices, officeDistributions] = await Promise.all([getBudgetYears(), getAicsDetails(), getOffices(), getOfficeDistributions()]);
		return { budgetYears, aicsDetails, offices, officeDistributions };
	} catch (error) {
		return { budgetYears: [], aicsDetails: [], offices: [], officeDistributions: [] };
	}
}

export const actions = {
	createAicsDetail: async ({ request }) => {
		const formData = await request.formData();
		const code = formData.get("code") as string;
		const amount = parseFloat(formData.get("amount") as string);
		const description = formData.get("description") as string;
		const budget_id = formData.get("budgetYearId") as string;
		try {
			const entry = await createAicsDetail({ code, amount, description, budget_id });
			return { success: true, entry };
		} catch (error) {
			return { success: false, error: String(error) };
		}
	},
	createBudgetYear: async ({ request }) => {
		const formData = await request.formData();
		const title = formData.get("title") as string;
		const type = formData.get("type") as string;
		const year = parseInt(formData.get("year") as string);
		try {
			const entry = await createBudgetYear({ title, type, year });
			return { success: true, entry };
		} catch (error) {
			return { success: false, error: String(error) };
		}
	},
	clearBudget: async () => {
		try {
			const count = await clearBudgetYears();
			return { success: true, message: `Deleted ${count} budget year(s)` };
		} catch (error) {
			return { success: false, error: String(error) };
		}
	},
	clearAicsDetails: async () => {
		try {
			const count = await clearAicsDetails();
			return { success: true, message: `Deleted ${count} AICS detail(s)` };
		} catch (error) {
			return { success: false, error: String(error) };
		}
	},
	clearOffices: async () => {
		try {
			const count = await clearOffices();
			return { success: true, message: `Deleted ${count} office(s)` };
		} catch (error) {
			return { success: false, error: String(error) };
		}
	},
	allocateFunds: async ({ request }) => {
		const formData = await request.formData();
		const budget_id = formData.get("budget_id") as string;
		const office_id = formData.get("office_id") as string;
		const amount = parseFloat(formData.get("amount") as string);
		const description = formData.get("description") as string;
		try {
			const [aicsDetails, officeDistributions] = await Promise.all([getAicsDetails(), getOfficeDistributions()]);
			const entry = aicsDetails.find((e: any) => e._id === budget_id);
			if (!entry) return { success: false, error: "Budget entry not found" };
			const totalCredit = officeDistributions
				.filter((d: any) => d.budget_id === budget_id)
				.reduce((sum: number, d: any) => sum + (Number(d.amount) || 0), 0);
			const balance = (Number(entry.amount) || 0) - totalCredit;
			if (balance <= 0) return { success: false, error: "This budget entry is fully allocated (balance is 0)." };
			if (amount > balance) return { success: false, error: `Amount exceeds remaining balance of ₱${balance.toFixed(2)}.` };
			const result = await createOfficeDistribution({ budget_id, office_id, amount, description });
			return { success: true, entry: result };
		} catch (error) {
			return { success: false, error: String(error) };
		}
	}
};
