<script lang="ts">
	import { page } from "$app/stores";
	import SubsidyAssignment from "$lib/modals/SubsidyAssignment.svelte";

	let { data } = $props();

	let showSubsidy = $state(false);
	let budgetId = $derived($page.url.searchParams.get("budgetId") ?? "");

	let distributions = $state<Array<{ subsidyType: string; amount: number; officeId: string; budgetId: string }>>([]);

	let loaded = $state(false);
	let storageKey = $derived(`distributions_${data.office?._id}_${data.budgetId}`);

	$effect(() => {
		loaded = false;
		distributions = [];
		if (typeof localStorage !== "undefined") {
			try {
				const stored = localStorage.getItem(storageKey);
				if (stored) distributions = JSON.parse(stored);
			} catch {}
			loaded = true;
		}
	});

	$effect(() => {
		if (loaded) {
			try {
				localStorage.setItem(storageKey, JSON.stringify(distributions));
			} catch {}
		}
	});

	let totalDistributed = $derived(distributions.reduce((s, d) => s + d.amount, 0));
	let remainingBalance = $derived(data.totalDebit - totalDistributed);

	let financialTotal = $derived(distributions.filter(d => d.subsidyType === "Financial").reduce((s, d) => s + d.amount, 0));
	let burialTotal = $derived(distributions.filter(d => d.subsidyType === "Burial").reduce((s, d) => s + d.amount, 0));
	let medicalTotal = $derived(distributions.filter(d => d.subsidyType === "Medical").reduce((s, d) => s + d.amount, 0));

	const formatCurrency = (n: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(n);

	function formatDate(d: any) {
		if (!d) return "—";
		const date = new Date(d);
		if (isNaN(date.getTime())) return "—";
		return date.toLocaleDateString("en-PH", { month: "2-digit", day: "2-digit", year: "2-digit" });
	}

	function onSave(subsidyData: { subsidyType: string; amount: number; officeId: string; budgetId: string }) {
		const entry = { _id: crypto.randomUUID(), ...subsidyData };
		distributions = [...distributions, entry];
	}

	$effect(() => {
		if (distributions.length > 0) {
			console.log("Saved distributions:", JSON.stringify(distributions, null, 2));
		}
	});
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
	<div class="rounded-box border border-base-300 p-5">
		<div class="text-xs font-medium uppercase tracking-wider text-base-content/50 mb-2">Total Budget</div>
		<div class="text-2xl font-bold">{formatCurrency(data.totalDebit)}</div>
	</div>
	<div class="rounded-box border border-base-300 p-5">
		<div class="text-xs font-medium uppercase tracking-wider text-base-content/50 mb-2">Already Distributed</div>
		<div class="text-2xl font-bold {totalDistributed > 0 ? 'text-warning' : 'text-base-content/40'}">{formatCurrency(totalDistributed)}</div>
	</div>
	<div class="rounded-box border border-base-300 p-5">
		<div class="text-xs font-medium uppercase tracking-wider text-base-content/50 mb-2">Remaining Balance</div>
		<div class="text-2xl font-bold {remainingBalance > 0 ? 'text-success' : 'text-base-content/40'}">{formatCurrency(remainingBalance)}</div>
	</div>
</div>

<div class="divider my-2"></div>

<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
	<div class="rounded-box border border-base-300 p-5">
		<div class="text-xs font-medium uppercase tracking-wider text-base-content/50 mb-2">Financial</div>
		<div class="text-2xl font-bold {financialTotal > 0 ? 'text-primary' : 'text-base-content/40'}">{formatCurrency(financialTotal)}</div>
	</div>
	<div class="rounded-box border border-base-300 p-5">
		<div class="text-xs font-medium uppercase tracking-wider text-base-content/50 mb-2">Burial</div>
		<div class="text-2xl font-bold {burialTotal > 0 ? 'text-info' : 'text-base-content/40'}">{formatCurrency(burialTotal)}</div>
	</div>
	<div class="rounded-box border border-base-300 p-5">
		<div class="text-xs font-medium uppercase tracking-wider text-base-content/50 mb-2">Medical</div>
		<div class="text-2xl font-bold {medicalTotal > 0 ? 'text-success' : 'text-base-content/40'}">{formatCurrency(medicalTotal)}</div>
	</div>
</div>

<div class="flex justify-end mb-6">
	<button class="btn btn-primary" onclick={() => showSubsidy = true} disabled={remainingBalance <= 0}><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" /></svg>Distribute Budget</button>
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
						<th class="text-right">Received from {data.selectedBudgetYear ? `${data.selectedBudgetYear.title} ${data.selectedBudgetYear.year}` : '—'} (₱)</th>
					</tr>
				</thead>
				<tbody>
					{#each data.allocations as alloc}
						<tr>
							<td class="font-mono text-xs text-base-content/60">{formatDate(alloc.budgetDate)}</td>
							<td class="font-mono text-xs">{alloc.budgetCode}</td>
							<td>{alloc.description || alloc.budgetDescription}</td>
							<td class="text-right font-mono">{formatCurrency(alloc.debit)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

{#if data.allocations.length === 0}
	<p class="text-center text-base-content/40 py-16">No allocations for this office yet.</p>
{/if}

{#if distributions.length > 0}
<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-4">
	<div class="px-4 pt-4 pb-2 text-lg font-semibold flex items-center justify-between">
		Saved Subsidy Distributions
		<button class="btn btn-outline btn-error btn-sm" onclick={() => distributions = []}>Clear All</button>
	</div>
	<div class="px-4 pb-4">
		<div class="overflow-x-auto">
			<table class="table table-sm">
				<thead>
					<tr>
						<th>Subsidy Type</th>
						<th class="text-right">Amount</th>
					</tr>
				</thead>
				<tbody>
					{#each distributions as d, i}
						<tr>
							<td>{d.subsidyType}</td>
							<td class="text-right font-mono">{formatCurrency(d.amount)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>
{/if}

{:else}
	<h1 class="text-3xl font-bold text-error">Office not found</h1>
{/if}

<SubsidyAssignment open={showSubsidy} onClose={() => showSubsidy = false} onSave={onSave} officeId={data.office._id} budgetId={budgetId} remainingBalance={remainingBalance} />
