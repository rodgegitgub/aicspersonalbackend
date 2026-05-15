import { getBudgetYears, getOffices, getSubsidies, getConstituents, getClaims } from "$lib/server/db";

export async function load({ url }) {
	const budgetId = url.searchParams.get("budgetId") || "";
	const officeId = url.searchParams.get("officeId") || "";
	const type = url.searchParams.get("type") || "";

	try {
		const [budgetYears, offices, subsidies, constituents, allClaims] = await Promise.all([
			getBudgetYears(),
			getOffices(),
			getSubsidies(),
			getConstituents(),
			getClaims()
		]);

		const budgetYear = budgetYears.find((y: any) => y._id === budgetId) || null;
		const office = offices.find((o: any) => o._id === officeId) || null;

		const filteredSubsidies = subsidies.filter(
			(s: any) => s.subsidyType === type && s.officeId === officeId && (!budgetId || s.budgetId === budgetId)
		);

		const subsidyIds = filteredSubsidies.map((s: any) => s._id);
		const claims = allClaims.filter((c: any) => subsidyIds.includes(c.subsidyID?._id || c.subsidyID));

		const totalAmount = filteredSubsidies.reduce((sum: number, s: any) => sum + (Number(s.amount) || 0), 0);

		return { budgetYear, office, type, subsidies: filteredSubsidies, claims, totalAmount, constituents };
	} catch (error) {
		return { budgetYear: null, office: null, type, subsidies: [], claims: [], totalAmount: 0 };
	}
}
