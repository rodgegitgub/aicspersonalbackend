<script lang="ts">
	import AddAicsBudgetModal from "$lib/modals/AddAicsBudget.svelte";

	let { data } = $props();

	let selectedBudgetYearId = $state("");
	let showAicsModal = $state(false);

	let selectedBudgetYear = $derived(
		data.budgetYears.find((y: { _id: string }) => y._id === selectedBudgetYearId)
	);

	let isMaip = $derived(selectedBudgetYear?.type === "MAIP Budget");

	const formatCurrency = (amount: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(amount);

	const aicsData = {
		total: 5000000,
		allocated: 3200000,
		remaining: 1800000
	};

	const aicsEntries = [
		{ code: "B-2026-001", amount: 500000, description: "DSWD Regional Office funding" },
		{ code: "B-2026-002", amount: 300000, description: "LGU City Mayor allocation" },
		{ code: "B-2025-001", amount: 250000, description: "DSWD Provincial Office support" },
		{ code: "B-2025-002", amount: 150000, description: "Local Business partnership" }
	];

	const maipData = {
		total: 3000000,
		allocated: 1800000,
		remaining: 1200000
	};

	const maipEntries = [
		{ sponsor: "DSWD", amount: 400000 },
		{ sponsor: "LGU", amount: 250000 }
	];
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

{#if selectedBudgetYear && !isMaip}
<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-6">
	<div class="px-4 pt-4 pb-2 text-lg font-semibold">AICS {selectedBudgetYear.year}</div>
	<div class="px-4 pb-4">
		<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
			<div class="stat bg-base-200/50 rounded-box">
				<div class="stat-title">AICS Budget of</div>
				<div class="stat-value text-primary">{formatCurrency(aicsData.total)}</div>
				<div class="stat-desc">Reserve for future content</div>
			</div>
			<div class="stat bg-base-200/50 rounded-box">
				<div class="stat-title">Allocated</div>
				<div class="stat-value text-info">{formatCurrency(aicsData.allocated)}</div>
				<div class="stat-desc">Total amount allocated</div>
			</div>
			<div class="stat bg-base-200/50 rounded-box">
				<div class="stat-title">Remaining Balance</div>
				<div class="stat-value text-success">{formatCurrency(aicsData.remaining)}</div>
				<div class="stat-desc">Available for allocation</div>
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

<AddAicsBudgetModal open={showAicsModal} onClose={() => showAicsModal = false} budgetYearId={selectedBudgetYearId} />
{/if}

{#if selectedBudgetYear && isMaip}
<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-4">
	<div class="px-4 pt-4 pb-2 text-lg font-semibold">MAIP Title Placeholder</div>
	<div class="px-4 pb-4">
		<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
			<div class="stat bg-base-200/50 rounded-box">
				<div class="stat-title">MAIP Budget of</div>
				<div class="stat-value text-primary">{formatCurrency(maipData.total)}</div>
				<div class="stat-desc">Reserve for future content</div>
			</div>
			<div class="stat bg-base-200/50 rounded-box">
				<div class="stat-title">Allocated</div>
				<div class="stat-value text-info">{formatCurrency(maipData.allocated)}</div>
				<div class="stat-desc">Total amount allocated</div>
			</div>
			<div class="stat bg-base-200/50 rounded-box">
				<div class="stat-title">Remaining Balance</div>
				<div class="stat-value text-success">{formatCurrency(maipData.remaining)}</div>
				<div class="stat-desc">Available for allocation</div>
			</div>
		</div>
	</div>
</div>

<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-4">
	<div class="px-4 pt-4 pb-2 text-lg font-semibold flex items-center justify-between">
		MAIP Budget Entries
		<button class="btn btn-outline btn-primary btn-sm"><svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>Add MAIP Budget</button>
	</div>
	<div class="px-4 pb-4">
		<div class="overflow-x-auto">
			<table class="table table-sm">
				<thead>
					<tr>
						<th>Sponsor</th>
						<th class="text-right">Amount</th>
						<th>Action</th>
					</tr>
				</thead>
				<tbody>
					{#each maipEntries as entry}
						<tr>
							<td>{entry.sponsor}</td>
							<td class="text-right font-mono">{formatCurrency(entry.amount)}</td>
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
{/if}
