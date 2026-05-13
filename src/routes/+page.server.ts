import { getBudgetYears, getAicsDetails, createAicsDetail } from "$lib/server/db";

export async function load() {
	try {
		const [budgetYears, aicsDetails] = await Promise.all([getBudgetYears(), getAicsDetails()]);
		return { budgetYears, aicsDetails };
	} catch (error) {
		return { budgetYears: [], aicsDetails: [] };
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
	}
};
