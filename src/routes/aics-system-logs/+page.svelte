<script lang="ts">
	import { page } from "$app/stores";
	import { goto } from "$app/navigation";

	let { data } = $props();
	let logs = $derived(data.logs?.data || []);
	let total = $derived(data.logs?.total || 0);
	let pages = $derived(data.logs?.pages || 1);
	let currentPage = $derived(parseInt($page.url.searchParams.get("page") || "1"));

	let selectedUser = $state($page.url.searchParams.get("userId") || "");
	let selectedAction = $state($page.url.searchParams.get("action") || "");
	let selectedResource = $state($page.url.searchParams.get("resource") || "");

	function applyFilters() {
		const qs = new URLSearchParams();
		if (selectedUser) qs.set("userId", selectedUser);
		if (selectedAction) qs.set("action", selectedAction);
		if (selectedResource) qs.set("resource", selectedResource);
		qs.set("page", "1");
		goto("/aics-system-logs?" + qs.toString(), { replaceState: true });
	}

	function goPage(p: number) {
		const qs = new URLSearchParams($page.url.searchParams);
		qs.set("page", String(p));
		goto("/aics-system-logs?" + qs.toString(), { replaceState: true });
	}

	const fmtDate = (d: string) => {
		if (!d) return "—";
		return new Date(d).toLocaleString("en-PH", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
	};

	const actionBadge = (a: string) => {
		if (a === "CREATE") return "badge badge-success badge-sm";
		if (a === "UPDATE") return "badge badge-info badge-sm";
		if (a === "DELETE") return "badge badge-error badge-sm";
		return "badge badge-ghost badge-sm";
	};

	const resourceIcon = (r: string) => {
		if (r === "Claim") return "M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z";
		if (r === "Subsidy") return "M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z";
		if (r === "Constituent") return "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z";
		if (r === "User") return "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z";
		return "M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z";
	};
</script>

<div class="flex items-center justify-between mb-6">
	<div>
		<h1 class="text-2xl font-bold">Audit Logs</h1>
		<p class="text-sm text-base-content/60">{total} entries recorded</p>
	</div>
</div>

<div class="flex flex-wrap gap-3 mb-4 items-end">
	<div class="form-control">
		<label class="label"><span class="label-text">User</span></label>
		<select class="select select-bordered select-sm" bind:value={selectedUser} onchange={applyFilters}>
			<option value="">All Users</option>
			{#each data.users as u}
				<option value={u._id}>{u.name}</option>
			{/each}
		</select>
	</div>
	<div class="form-control">
		<label class="label"><span class="label-text">Action</span></label>
		<select class="select select-bordered select-sm" bind:value={selectedAction} onchange={applyFilters}>
			<option value="">All Actions</option>
			<option value="CREATE">CREATE</option>
			<option value="UPDATE">UPDATE</option>
			<option value="DELETE">DELETE</option>
		</select>
	</div>
	<div class="form-control">
		<label class="label"><span class="label-text">Resource</span></label>
		<select class="select select-bordered select-sm" bind:value={selectedResource} onchange={applyFilters}>
			<option value="">All Resources</option>
			<option value="Claim">Claim</option>
			<option value="Subsidy">Subsidy</option>
			<option value="Constituent">Constituent</option>
			<option value="User">User</option>
			<option value="Budget">Budget</option>
		</select>
	</div>
	<button class="btn btn-sm btn-ghost" onclick={() => { selectedUser = ""; selectedAction = ""; selectedResource = ""; applyFilters(); }}>Clear</button>
</div>

<div class="bg-base-100 border border-base-200 rounded-box shadow-sm overflow-hidden">
	<div class="overflow-x-auto">
		<table class="table table-sm table-zebra">
			<thead>
				<tr>
					<th>Date</th>
					<th>User</th>
					<th>Action</th>
					<th>Resource</th>
					<th>Description</th>
				</tr>
			</thead>
			<tbody>
				{#each logs as entry}
					<tr class="hover">
						<td class="text-xs whitespace-nowrap">{fmtDate(entry.createdAt)}</td>
						<td class="font-medium">{entry.userName || "—"}</td>
						<td><span class={actionBadge(entry.action)}>{entry.action}</span></td>
						<td class="flex items-center gap-1">
							<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4 text-base-content/50"><path stroke-linecap="round" stroke-linejoin="round" d={resourceIcon(entry.resource)} /></svg>
							{entry.resource}
						</td>
						<td class="text-sm">{entry.description}</td>
					</tr>
				{:else}
					<tr>
						<td class="text-base-content/40 text-center py-12" colspan="5">
							<div class="flex flex-col items-center gap-2">
								<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1" stroke="currentColor" class="size-8"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>
								No audit logs found
							</div>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>

{#if pages > 1}
<div class="flex items-center justify-center gap-2 mt-4">
	<button class="join-item btn btn-sm" disabled={currentPage <= 1} onclick={() => goPage(currentPage - 1)}>Previous</button>
	<span class="text-sm text-base-content/60">Page {currentPage} of {pages}</span>
	<button class="join-item btn btn-sm" disabled={currentPage >= pages} onclick={() => goPage(currentPage + 1)}>Next</button>
</div>
{/if}
