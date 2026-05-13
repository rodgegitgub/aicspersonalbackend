import { getOffices, createOffice } from "$lib/server/db";

export async function load() {
	try {
		const entries = await getOffices();
		return { entries };
	} catch (error) {
		console.error("Failed to load offices:", error);
		return { entries: [] };
	}
}

export const actions = {
	createOffice: async ({ request }) => {
		const formData = await request.formData();
		const name = formData.get("name") as string;

		try {
			const entry = await createOffice({ name });
			console.log("Created office:", JSON.stringify(entry, null, 2));
			return { success: true, entry };
		} catch (error) {
			console.error("Failed to create office:", error);
			return { success: false, error: String(error) };
		}
	}
};
