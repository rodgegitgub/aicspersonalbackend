<script lang="ts">
	import { page } from "$app/stores";
	import SubsidyAssignment from "$lib/modals/SubsidyAssignment.svelte";

	let { data } = $props();

	let showSubsidy = $state(false);
	let budgetId = $derived($page.url.searchParams.get("budgetId") ?? "");

	const formatCurrency = (n: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(n);

	function formatDate(d: any) {
		if (!d) return "—";
		const date = new Date(d);
		if (isNaN(date.getTime())) return "—";
		return date.toLocaleDateString("en-PH", { month: "2-digit", day: "2-digit", year: "2-digit" });
	}
</script>

{#if data.office}
<h1 class="text-2xl font-bold mb-1">{data.office.name}</h1>
<p class="text-sm text-base-content/60 mb-6">
	{#if data.selectedBudgetYear}
		Allocations for {data.selectedBudgetYear.title}
	{:else}
		All allocations
	{/if}
</p>

<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
	<div class="stat bg-primary/10 border border-primary/20 rounded-box">
		<div class="stat-title">Financial</div>
		<div class="stat-value text-primary text-3xl">₱0</div>
	</div>
	<div class="stat bg-info/10 border border-info/20 rounded-box">
		<div class="stat-title">Burial</div>
		<div class="stat-value text-info text-3xl">₱0</div>
	</div>
	<div class="stat bg-success/10 border border-success/20 rounded-box">
		<div class="stat-title">Medical</div>
		<div class="stat-value text-success text-3xl">₱0</div>
	</div>
</div>

<div class="flex justify-end mb-6">
	<button class="btn btn-primary" onclick={() => showSubsidy = true}><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" /></svg>Distribute Budget</button>
</div>

<div class="bg-base-100 border border-base-200 rounded-box shadow-sm">
	<div class="px-4 pt-4 pb-2 text-lg font-semibold">Allocations</div>
	<div class="px-4 pb-4">
		<div class="overflow-x-auto">
			<table class="table table-sm">
				<thead>
					<tr>
						<th>Date</th>
						<th>Reference</th>
						<th>Particulars</th>
						<th class="text-right">Debit (₱)</th>
						<th class="text-right">Credit (₱)</th>
						<th class="text-right">Balance (₱)</th>
					</tr>
				</thead>
				<tbody>
					{#each data.allocations as alloc}
						<tr>
							<td class="font-mono text-xs text-base-content/60">{formatDate(alloc.budgetDate)}</td>
							<td class="font-mono text-xs">{alloc.budgetCode}</td>
							<td>{alloc.description || alloc.budgetDescription}</td>
							<td class="text-right font-mono">{formatCurrency(alloc.debit)}</td>
							<td class="text-right font-mono text-base-content/60">—</td>
							<td class="text-right font-mono font-semibold">{formatCurrency(data.totalDebit)}</td>
						</tr>
					{/each}
				</tbody>
				<tfoot>
					<tr class="font-semibold border-t-2 border-base-300">
						<td colspan="3">Total</td>
						<td class="text-right font-mono">{formatCurrency(data.totalDebit)}</td>
						<td class="text-right font-mono text-base-content/60">—</td>
						<td class="text-right font-mono">{formatCurrency(data.totalDebit)}</td>
					</tr>
				</tfoot>
			</table>
		</div>
	</div>
</div>

{#if data.allocations.length === 0}
	<p class="text-center text-base-content/40 py-16">No allocations for this office yet.</p>
{/if}

{:else}
	<h1 class="text-3xl font-bold text-error">Office not found</h1>
{/if}

<SubsidyAssignment open={showSubsidy} onClose={() => showSubsidy = false} officeId={data.office._id} budgetId={budgetId} />
