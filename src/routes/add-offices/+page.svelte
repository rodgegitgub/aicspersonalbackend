<script lang="ts">
	import AddOfficeModal from "$lib/modals/AddOffice.svelte";

	let { data } = $props();

	let showModal = $state(false);
</script>

<div class="flex items-center justify-between">
	<div>
		<h1 class="text-2xl font-bold">Offices</h1>
		<p class="text-sm text-base-content/60 mt-1">Manage office entries</p>
	</div>
	<button class="btn btn-outline btn-primary btn-square btn-lg" aria-label="Add Office" onclick={() => showModal = true}>
		<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
	</button>
</div>

<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-6">
	<div class="px-4 pb-4">
		<div class="overflow-x-auto">
			<table class="table table-sm table-zebra">
				<thead>
					<tr>
						<th>Office</th>
						<th class="text-center">Financial</th>
						<th class="text-center">Burial</th>
						<th class="text-center">Medical</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each data.entries as entry}
						<tr class="hover">
							<td>{entry.name}</td>
							<td class="text-center">{#if entry.financial}<span class="text-success font-bold text-lg">✓</span>{:else}<span class="text-base-content/30">—</span>{/if}</td>
							<td class="text-center">{#if entry.burial}<span class="text-info font-bold text-lg">✓</span>{:else}<span class="text-base-content/30">—</span>{/if}</td>
							<td class="text-center">{#if entry.medical}<span class="text-success font-bold text-lg">✓</span>{:else}<span class="text-base-content/30">—</span>{/if}</td>
							<td>
								<button class="btn btn-ghost btn-xs">Edit</button>
								<button class="btn btn-ghost btn-xs text-error">Delete</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

<AddOfficeModal open={showModal} onClose={() => showModal = false} />
