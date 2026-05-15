<script lang="ts">
	import { enhance } from "$app/forms";
	import AddBudgetYearModal from "$lib/modals/AddBudgetYear.svelte";

	let { data } = $props();

	let showModal = $state(false);
</script>

<div class="flex items-center justify-between">
	<div>
		<h1 class="text-2xl font-bold">Budget Year</h1>
		<p class="text-sm text-base-content/60 mt-1">Manage budget year entries</p>
	</div>
	<button class="btn btn-outline btn-primary btn-square btn-lg" aria-label="Add Budget Year" onclick={() => showModal = true}><svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg></button>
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
								<button class="btn btn-ghost btn-xs">Edit</button>
								<form method="POST" action="?/deleteBudgetYear" use:enhance class="inline">
									<input type="hidden" name="id" value={entry._id} />
									<button class="btn btn-ghost btn-xs text-error">Delete</button>
								</form>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

<AddBudgetYearModal open={showModal} onClose={() => showModal = false} />
