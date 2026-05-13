import { getBudgetYears, getAicsDetails, getOffices, createAicsDetail } from "$lib/server/db";

export async function load() {
	try {
		const [budgetYears, aicsDetails, offices] = await Promise.all([getBudgetYears(), getAicsDetails(), getOffices()]);
		return { budgetYears, aicsDetails, offices };
	} catch (error) {
		return { budgetYears: [], aicsDetails: [], offices: [] };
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
