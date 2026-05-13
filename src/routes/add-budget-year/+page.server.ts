import { getBudgetYears, createBudgetYear, deleteBudgetYear } from "$lib/server/db";

export async function load() {
	try {
		const entries = await getBudgetYears();
		return { entries };
	} catch (error) {
		return { entries: [] };
	}
}

export const actions = {
	deleteBudgetYear: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get("id") as string;
		try {
			await deleteBudgetYear(id);
			return { success: true };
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
	}
};
