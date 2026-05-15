<script lang="ts">
	import { page } from "$app/stores";

	let { data } = $props();

	let budgetId = $derived($page.url.searchParams.get("budgetId") ?? "");
</script>

<div class="flex items-center justify-between mb-6">
	<div>
		<h1 class="text-2xl font-bold">Offices</h1>
		<p class="text-sm text-base-content/60 mt-1">Select an office to view details</p>
	</div>
</div>

<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
	{#each data.offices as office}
		<a href="/office-page/{office._id}?budgetId={budgetId}" class="btn btn-outline btn-primary h-auto min-h-28 text-lg font-semibold flex flex-col items-center justify-center gap-2 border-2 hover:text-white py-4 transition-all duration-200 hover:shadow-md hover:scale-[1.02]">
			<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-8"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" /></svg>
			{office.name}
			<div class="flex gap-2 text-xs font-normal">
				{#if office.financial}<span class="badge badge-primary badge-sm">Financial</span>{/if}
				{#if office.burial}<span class="badge badge-info badge-sm">Burial</span>{/if}
				{#if office.medical}<span class="badge badge-success badge-sm">Medical</span>{/if}
			</div>
		</a>
	{/each}
</div>

{#if data.offices.length === 0}
	<div class="flex flex-col items-center justify-center py-16 text-base-content/40">
		<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1" stroke="currentColor" class="size-12 mb-3"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" /></svg>
		<p class="text-sm">No offices found. Add one from the menu.</p>
	</div>
{/if}
