import { getAuditLogs, getUsers } from "$lib/server/db";

export async function load({ url }) {
	const page = parseInt(url.searchParams.get("page") || "1");
	const userId = url.searchParams.get("userId") || "";
	const action = url.searchParams.get("action") || "";
	const resource = url.searchParams.get("resource") || "";

	try {
		const [logs, users] = await Promise.all([
			getAuditLogs({ page, limit: 50, userId, action, resource }),
			getUsers()
		]);
		return { logs, users };
	} catch (error) {
		return { logs: { data: [], total: 0, page: 1, pages: 0 }, users: [] };
	}
}
