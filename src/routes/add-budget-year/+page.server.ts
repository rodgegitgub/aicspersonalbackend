import { getBudgetYears, createBudgetYear, deleteBudgetYear } from "$lib/server/db";

export async function load() {
	try {
		const entries = await getBudgetYears();
		return { entries };
	} catch (error) {
		console.error("Failed to connect to AICS API:", error);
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
			console.log("Created budget year:", JSON.stringify(entry, null, 2));
			return { success: true, entry };
		} catch (error) {
			console.error("Failed to create budget year:", error);
			return { success: false, error: String(error) };
		}
	},

	deleteBudgetYear: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get("id") as string;

		try {
			await deleteBudgetYear(id);
			console.log("Deleted budget year:", id);
			return { success: true };
		} catch (error) {
			console.error("Failed to delete budget year:", error);
			return { success: false, error: String(error) };
		}
	}
};
