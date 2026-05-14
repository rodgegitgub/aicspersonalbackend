import { getOffices, createOffice } from "$lib/server/db";

export async function load() {
	try {
		const entries = await getOffices();
		return { entries };
	} catch (error) {
		return { entries: [] };
	}
}

export const actions = {
	createOffice: async ({ request }) => {
		const formData = await request.formData();
		const name = formData.get("name") as string;
		const financial = formData.get("financial") === "true";
		const burial = formData.get("burial") === "true";
		const medical = formData.get("medical") === "true";
		try {
			const entry = await createOffice({ name, financial, burial, medical });
			return { success: true, entry };
		} catch (error) {
			return { success: false, error: String(error) };
		}
	}
};
