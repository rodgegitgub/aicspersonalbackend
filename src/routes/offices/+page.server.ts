import { getOffices } from "$lib/server/db";

export async function load() {
	try {
		const offices = await getOffices();
		return { offices };
	} catch (error) {
		return { offices: [] };
	}
}
