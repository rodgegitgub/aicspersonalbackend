<script lang="ts">
	let { data } = $props();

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
						<th class="text-right">Amount (₱)</th>
					</tr>
				</thead>
				<tbody>
					{#each data.allocations as alloc}
						<tr>
							<td class="font-mono text-xs text-base-content/60">{formatDate(alloc.budgetDate)}</td>
							<td class="font-mono text-xs">{alloc.budgetCode}</td>
							<td>{alloc.description || alloc.budgetDescription}</td>
							<td class="text-right font-mono">{formatCurrency(alloc.amount)}</td>
						</tr>
					{/each}
				</tbody>
				<tfoot>
					<tr class="font-semibold border-t-2 border-base-300">
						<td colspan="3">Total</td>
						<td class="text-right font-mono">{formatCurrency(data.totalAllocated)}</td>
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
