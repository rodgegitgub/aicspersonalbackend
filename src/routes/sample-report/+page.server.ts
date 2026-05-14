import { getBudgetYears, getAicsDetails, getOffices, getOfficeDistributions } from "$lib/server/db";

export async function load({ url }) {
	const budgetId = url.searchParams.get("budgetId") || "";

	try {
		const [budgetYears, aicsDetails, offices, officeDistributions] = await Promise.all([
			getBudgetYears(),
			getAicsDetails(),
			getOffices(),
			getOfficeDistributions()
		]);

		const budgetYear = budgetYears.find((y: any) => y._id === budgetId) || null;

		const aicsEntries = aicsDetails.filter((e: any) => e.budget_id === budgetId);
		const aicsEntryIds = new Set(aicsEntries.map((e: any) => e._id));
		const filteredDistributions = officeDistributions.filter((d: any) => aicsEntryIds.has(d.budget_id));

		const totalDebit = aicsEntries.reduce((s: number, e: any) => s + (Number(e.amount) || 0), 0);
		const totalCredit = filteredDistributions.reduce((s: number, d: any) => s + (Number(d.amount) || 0), 0);

		return {
			budgetYear,
			aicsEntries,
			distributions: filteredDistributions,
			offices,
			totalDebit,
			totalCredit,
			totalBalance: totalDebit - totalCredit,
			budgetId
		};
	} catch (error) {
		return {
			budgetYear: null,
			aicsEntries: [],
			distributions: [],
			offices: [],
			totalDebit: 0,
			totalCredit: 0,
			totalBalance: 0,
			budgetId
		};
	}
}
