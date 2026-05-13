import { getBudgetYears } from "$lib/server/db";

export async function load() {
	try {
		const budgetYears = await getBudgetYears();
		return { budgetYears };
	} catch (error) {
		console.error("Failed to load budget years:", error);
		return { budgetYears: [] };
	}
}
