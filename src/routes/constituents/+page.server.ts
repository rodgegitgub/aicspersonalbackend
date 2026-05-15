import { getConstituents, getBarangays } from "$lib/server/db";

export async function load() {
	try {
		const [constituents, barangays] = await Promise.all([getConstituents(), getBarangays()]);
		const barangayMap = Object.fromEntries(barangays.map((b: any) => [b._id, b.name]));
		return { constituents, barangays, barangayMap };
	} catch (error) {
		return { constituents: [], barangays: [], barangayMap: {} };
	}
}
