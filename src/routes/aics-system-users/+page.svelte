<script lang="ts">
	import { invalidateAll } from "$app/navigation";
	import AddUserModal from "$lib/modals/AddUser.svelte";

	let { data } = $props();

	let showModal = $state(false);

	const handleSave = async () => {
		await invalidateAll();
		showModal = false;
	};
</script>

<div class="flex items-center justify-between">
	<div>
		<h1 class="text-2xl font-bold">AICS System Users</h1>
		<p class="text-sm text-base-content/60 mt-1">Manage system user accounts</p>
	</div>
	<button class="btn btn-outline btn-primary btn-square btn-lg" aria-label="Add User" onclick={() => showModal = true}>
		<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
	</button>
</div>

<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-6">
	<div class="px-4 pb-4">
		<div class="overflow-x-auto">
			<table class="table table-zebra">
				<thead>
					<tr>
						<th>Name</th>
						<th>Office Assignment</th>
						<th>Status</th>
						<th>Username</th>
						<th>Password</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each data.users as entry (entry._id)}
						<tr class="hover">
							<td>{entry.name}</td>
							<td>{entry.officeId?.name ?? "—"}</td>
							<td><span class="badge badge-sm {entry.status === 'Active' ? 'badge-success' : 'badge-ghost'}">{entry.status}</span></td>
							<td class="font-mono">{entry.username}</td>
							<td class="font-mono text-base-content/40">••••••••</td>
							<td>
								<button class="btn btn-ghost btn-xs">Edit</button>
								<button class="btn btn-ghost btn-xs text-error">Delete</button>
							</td>
						</tr>
					{:else}
						<tr class="hover">
							<td colspan="6" class="text-center text-base-content/40 py-8">
								<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-12 mx-auto mb-2 opacity-30"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
								<div>No users yet</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

<AddUserModal open={showModal} offices={data.offices} onSave={handleSave} onClose={() => showModal = false} />
