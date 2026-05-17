import { getOffices, getUsers, createUser } from "$lib/server/db";

export async function load() {
	try {
		const [offices, users] = await Promise.all([getOffices(), getUsers()]);
		return { offices, users };
	} catch (error) {
		return { offices: [], users: [] };
	}
}

export const actions = {
	createUser: async ({ request }) => {
		const formData = await request.formData();
		const name = formData.get("name") as string;
		const officeId = formData.get("officeId") as string;
		const status = formData.get("status") as string;
		const username = formData.get("username") as string;
		const password = formData.get("password") as string;

		const uid = formData.get("userId") as string;
		const uname = formData.get("userName") as string;
		const headers = uid ? { "x-user-id": uid, "x-user-name": uname } : {};

		try {
			const entry = await createUser({ name, officeId, status, username, password }, headers);
			return { success: true, entry };
		} catch (error) {
			return { success: false, error: String(error) };
		}
	}
};
