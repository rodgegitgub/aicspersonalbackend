<script lang="ts">
	import AddAicsBudgetModal from "$lib/modals/AddAicsBudget.svelte";
	import AllocateModal from "$lib/modals/Allocate.svelte";

	let { data } = $props();

	let selectedBudgetYearId = $state("");
	let showAicsModal = $state(false);
	let showAllocateModal = $state(false);
	let allocateBudgetId = $state("");

	let selectedBudgetYear = $derived(
		data.budgetYears.find((y: { _id: string }) => y._id === selectedBudgetYearId)
	);

	let isAics = $derived(selectedBudgetYear?.type === "AICS Budget");

	let aicsEntries = $derived(data.aicsDetails.filter((e: { budget_id: string }) => e.budget_id === selectedBudgetYearId));

	let totalAllocated = $derived(aicsEntries.reduce((sum: number, e: { amount: number }) => sum + (Number(e.amount) || 0), 0));

	const formatCurrency = (n: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(n);
</script>

<div class="flex items-center justify-between">
	<div>
		<h1 class="text-2xl font-bold">Dashboard</h1>
		<p class="text-sm text-base-content/60 mt-1">{selectedBudgetYear?.title ?? "Select a budget year"}</p>
	</div>
	<select class="select select-bordered w-48" bind:value={selectedBudgetYearId}>
		<option value="">Select Budget Year</option>
		{#each data.budgetYears as year}
			<option value={year._id}>{year.title} — {year.year}</option>
		{/each}
	</select>
</div>

{#if selectedBudgetYear && isAics}
<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-6">
	<div class="px-4 pt-4 pb-2 text-lg font-semibold">AICS {selectedBudgetYear.year}</div>
	<div class="px-4 pb-4">
		<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
			<div class="stat bg-primary/10 border border-primary/20 rounded-box">
				<div class="stat-figure text-primary">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-8"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
				</div>
				<div class="stat-title">Main Fund</div>
				<div class="stat-value text-primary">{formatCurrency(totalAllocated)}</div>
				<div class="stat-actions"><button class="btn btn-primary btn-sm">View Details</button></div>
			</div>
			<div class="stat bg-info/10 border border-info/20 rounded-box">
				<div class="stat-figure text-info">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-8"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 0 4.5 6h7.5a.75.75 0 0 0 .75-.75v-.75m0 0v-.75a.75.75 0 0 0-.75-.75H4.5a.75.75 0 0 0-.75.75v.75m0 0v14.25" /></svg>
				</div>
				<div class="stat-title">Allocated Funds</div>
				<div class="stat-value text-info">—</div>
				<div class="stat-actions"><button class="btn btn-info btn-sm">View Breakdown</button></div>
			</div>
			<div class="stat bg-success/10 border border-success/20 rounded-box">
				<div class="stat-figure text-success">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-8"><path stroke-linecap="round" stroke-linejoin="round" d="M21 11.25v8.25a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5v-8.25M12 4.5A.75.75 0 0 1 12 3m0 1.5a.75.75 0 0 0 0 1.5m0-1.5v10.5m0 0-3-3m3 3 3-3" /></svg>
				</div>
				<div class="stat-title">Remaining</div>
				<div class="stat-value text-success">—</div>
				<div class="stat-actions"><button class="btn btn-success btn-sm">Allocate Funds</button></div>
			</div>
		</div>
	</div>
</div>

<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-4">
	<div class="px-4 pt-4 pb-2 text-lg font-semibold flex items-center justify-between">
		AICS Budget Entries
		<button class="btn btn-outline btn-primary btn-sm" onclick={() => showAicsModal = true}><svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>Add AICS Budget</button>
	</div>
	<div class="px-4 pb-4">
		<div class="overflow-x-auto">
			<table class="table table-sm">
				<thead>
					<tr>
						<th>Budget Code</th>
						<th class="text-right">Amount</th>
						<th>Description</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each aicsEntries as entry}
						<tr>
							<td class="font-mono text-xs">{entry.code}</td>
							<td class="text-right font-mono">{formatCurrency(entry.amount)}</td>
							<td>{entry.description}</td>
							<td>
								<button class="btn btn-soft btn-success btn-xs" onclick={() => { allocateBudgetId = entry._id; showAllocateModal = true; }}>Allocate</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

<AddAicsBudgetModal open={showAicsModal} onClose={() => showAicsModal = false} budgetYearId={selectedBudgetYearId} />

<AllocateModal open={showAllocateModal} onClose={() => showAllocateModal = false} budgetId={allocateBudgetId} offices={data.offices} />
{/if}
