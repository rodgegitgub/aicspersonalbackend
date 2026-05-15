import { getOffices, getOfficeDistributions, getAicsDetails, getBudgetYears, getSubsidies, getClaims, getConstituents } from "$lib/server/db";

export async function load({ params, url }) {
	const budgetId = url.searchParams.get("budgetId") || "";

	const [offices, officeDistributions, aicsDetails, budgetYears, subsidies, allClaims, constituents] = await Promise.all([
		getOffices(),
		getOfficeDistributions(),
		getAicsDetails(),
		getBudgetYears(),
		getSubsidies(),
		getClaims(),
		getConstituents()
	]);

	const office = offices.find((o: { _id: string }) => o._id === params.id) || null;
	const selectedBudgetYear = budgetYears.find((y: { _id: string }) => y._id === budgetId) || null;

	const officeDistros = officeDistributions.filter((d: any) => d.office_id === params.id);

	if (budgetId) {
		const aicsIdsForBudget = aicsDetails
			.filter((e: any) => e.budget_id === budgetId)
			.map((e: any) => e._id);
		officeDistros.filter((d: any) => aicsIdsForBudget.includes(d.budget_id));
	}

	const allocations = officeDistros.map((d: any) => {
		const entry = aicsDetails.find((e: any) => e._id === d.budget_id);
		const budgetYear = entry ? budgetYears.find((b: any) => b._id === entry.budget_id) : null;
		return {
			date: d.createdAt || "",
			budgetDate: entry?.created_at || entry?.createdAt || null,
			budgetCode: entry?.code || "—",
			budgetDescription: entry?.description || "—",
			budgetSource: budgetYear ? `${budgetYear.title} ${budgetYear.year}` : "—",
			debit: Number(d.amount) || 0
		};
	});

	const officeSubsidies = subsidies.filter(
		(s: any) => s.officeId === params.id && (!budgetId || s.budgetId === budgetId)
	);

	const officeSubsidyIds = officeSubsidies.map((s: any) => s._id);
	const officeClaims = allClaims.filter((c: any) => officeSubsidyIds.includes(c.subsidyID?._id || c.subsidyID));

	return { office, selectedBudgetYear, budgetId, allocations, subsidies: officeSubsidies, claims: officeClaims, constituents };
}
