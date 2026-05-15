import { getBudgetYears, createBudgetYear, updateBudgetYear } from "$lib/server/db";

export async function load() {
	try {
		const entries = await getBudgetYears();
		return { entries };
	} catch (error) {
		return { entries: [] };
	}
}

export const actions = {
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

	updateBudgetYear: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get("id") as string;
		const type = formData.get("type") as string;
		const year = parseInt(formData.get("year") as string);
		const status = formData.get("status") as string;
		const title = type === "AICS Budget" ? "AICS" : type === "MAIP Budget" ? "MAIP" : "";

		try {
			const entry = await updateBudgetYear(id, { title, type, year, status });
			return { success: true, entry };
		} catch (error) {
			return { success: false, error: String(error) };
		}
	}
};
