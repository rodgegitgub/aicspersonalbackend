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

	const officeDistros = officeDistributions as Array<{ budget_id: string; office_id: string; amount: number; description: string; createdAt: string }>;
	const aicsEntries = aicsDetails as Array<{ _id: string; code: string; amount: number; description: string; created_at?: string; createdAt?: string; budget_id?: string }>;

	let filteredDistros = officeDistros.filter((d: any) => d.office_id === params.id);

	if (budgetId) {
		const aicsIdsForBudget = aicsEntries
			.filter((e: any) => e.budget_id === budgetId)
			.map((e: any) => e._id);
		filteredDistros = filteredDistros.filter((d: any) => aicsIdsForBudget.includes(d.budget_id));
	}

	const allocations = filteredDistros.map((d: any) => {
		const entry = aicsEntries.find((e: any) => e._id === d.budget_id);
		const budgetYear = entry ? budgetYears.find((b: any) => b._id === entry.budget_id) : null;
		const debit = Number(d.amount) || 0;
		return {
			...d,
			debit,
			balance: debit,
			budgetCode: entry?.code || "—",
			budgetDescription: entry?.description || "—",
			budgetDate: entry?.created_at || entry?.createdAt || null,
			budgetSource: budgetYear ? `${budgetYear.title} ${budgetYear.year}` : "—"
		};
	});

	const totalDebit = allocations.reduce((sum: number, a: any) => sum + a.debit, 0);

	const officeSubsidies = subsidies.filter(
		(s: any) => s.officeId === params.id && (!budgetId || s.budgetId === budgetId)
	);

	const officeSubsidyIds = officeSubsidies.map((s: any) => s._id);
	const officeClaims = allClaims.filter((c: any) => officeSubsidyIds.includes(c.subsidyID?._id || c.subsidyID));

	const claimedFinancial = officeClaims.filter((c: any) => {
		const sub = officeSubsidies.find((s: any) => (s._id === c.subsidyID?._id || s._id === c.subsidyID));
		return sub?.subsidyType === "Financial";
	}).reduce((sum: number, c: any) => sum + (c.amountDisbursed || 0), 0);

	const claimedBurial = officeClaims.filter((c: any) => {
		const sub = officeSubsidies.find((s: any) => (s._id === c.subsidyID?._id || s._id === c.subsidyID));
		return sub?.subsidyType === "Burial";
	}).reduce((sum: number, c: any) => sum + (c.amountDisbursed || 0), 0);

	const claimedMedical = officeClaims.filter((c: any) => {
		const sub = officeSubsidies.find((s: any) => (s._id === c.subsidyID?._id || s._id === c.subsidyID));
		return sub?.subsidyType === "Medical";
	}).reduce((sum: number, c: any) => sum + (c.amountDisbursed || 0), 0);

	return { office, allocations, totalDebit, selectedBudgetYear, budgetId, subsidies: officeSubsidies, claimedFinancial, claimedBurial, claimedMedical, officeClaims, constituents };
}
