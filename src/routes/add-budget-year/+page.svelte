<script lang="ts">
	import AddBudgetYearModal from "$lib/modals/AddBudgetYear.svelte";

	let { data } = $props();

	let showModal = $state(false);
	let editingEntry = $state<Record<string, unknown> | null>(null);

	const openAdd = () => {
		editingEntry = null;
		showModal = true;
	};

	const openEdit = (entry: Record<string, unknown>) => {
		editingEntry = entry;
		showModal = true;
	};

	const closeModal = () => {
		showModal = false;
		editingEntry = null;
	};
</script>

<div class="flex items-center justify-between">
	<div>
		<h1 class="text-2xl font-bold">Budget Year</h1>
		<p class="text-sm text-base-content/60 mt-1">Manage budget year entries</p>
	</div>
	<button class="btn btn-outline btn-primary btn-square btn-lg" aria-label="Add Budget Year" onclick={openAdd}><svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg></button>
</div>

<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-6">
	<div class="px-4 pb-4">
		<div class="overflow-x-auto">
			<table class="table table-zebra">
				<thead>
					<tr>
						<th>Title</th>
						<th>Type</th>
						<th>Year</th>
						<th>Status</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each data.entries as entry}
						<tr class="hover">
							<td>{entry.title}</td>
							<td><span class="badge badge-ghost badge-sm">{entry.type}</span></td>
							<td class="font-mono">{entry.year}</td>
							<td>
								<span class="badge badge-sm {entry.status === 'Active' ? 'badge-success' : 'badge-ghost'}">{entry.status || 'Active'}</span>
							</td>
							<td>
								<button class="btn btn-ghost btn-xs" onclick={() => openEdit(entry)}>Edit</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

<AddBudgetYearModal open={showModal} entry={editingEntry} onClose={closeModal} />
