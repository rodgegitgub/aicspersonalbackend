<script lang="ts">
	import { goto } from "$app/navigation";
	import { page } from "$app/stores";
	import SubsidyAssignment from "$lib/modals/SubsidyAssignment.svelte";

	let { data } = $props();

	let showSubsidy = $state(false);
	let budgetId = $derived($page.url.searchParams.get("budgetId") ?? "");

	let distributions = $state<Array<{ _id?: string; subsidyType: string; amount: number; officeId: string; budgetId: string }>>([]);

	$effect(() => {
		distributions = (data.subsidies || []).map((s: any) => ({ ...s }));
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

	async function onSave(subsidyData: { subsidyType: string; amount: number; officeId: string; budgetId: string }) {
		const res = await fetch("http://localhost:2036/aics-sys/api/subsidy", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(subsidyData)
		});
		const result = await res.json();
		if (result.data) {
			distributions = [...distributions, result.data];
		}
	}

	function goToSubsidyPage(type: string) {
		goto(`/subsidy-constituents?budgetId=${data.budgetId}&officeId=${data.office._id}&type=${type}`);
	}
</script>

{#if data.office}
<div class="flex items-center justify-between mb-6">
	<div>
		<h1 class="text-2xl font-bold mb-1">{data.office.name}</h1>
		<p class="text-sm text-base-content/60">
			{#if data.selectedBudgetYear}
				Allocations
			{:else}
				All allocations
			{/if}
		</p>
	</div>
	<a href="/dashboard?budgetId={data.budgetId}" class="btn btn-outline btn-primary btn-sm">Back to Dashboard</a>
</div>

<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
	<div class="stat bg-base-100 border border-primary/20 rounded-box">
		<div class="stat-title">Total Budget</div>
		<div class="stat-value">{formatCurrency(data.totalDebit)}</div>
	</div>
	<div class="stat bg-base-100 border border-warning/20 rounded-box">
		<div class="stat-title">Already Distributed</div>
		<div class="stat-value {totalDistributed > 0 ? 'text-warning' : 'text-base-content/40'}">{formatCurrency(totalDistributed)}</div>
	</div>
	<div class="stat bg-base-100 border border-success/20 rounded-box">
		<div class="stat-title">Remaining Balance</div>
		<div class="stat-value {remainingBalance > 0 ? 'text-success' : 'text-base-content/40'}">{formatCurrency(remainingBalance)}</div>
	</div>
</div>

{#if data.office.financial || data.office.burial || data.office.medical}
<div class="divider my-2"></div>

<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
	{#if data.office.financial}
	<button class="stat bg-primary/10 border border-primary/20 rounded-box text-left cursor-pointer hover:scale-[1.02] transition-transform" onclick={() => goToSubsidyPage("Financial")}>
		<div class="stat-title">Financial</div>
		<div class="stat-value text-primary">{formatCurrency(financialTotal)}</div>
	</button>
	{/if}
	{#if data.office.burial}
	<button class="stat bg-info/10 border border-info/20 rounded-box text-left cursor-pointer hover:scale-[1.02] transition-transform" onclick={() => goToSubsidyPage("Burial")}>
		<div class="stat-title">Burial</div>
		<div class="stat-value text-info">{formatCurrency(burialTotal)}</div>
	</button>
	{/if}
	{#if data.office.medical}
	<button class="stat bg-success/10 border border-success/20 rounded-box text-left cursor-pointer hover:scale-[1.02] transition-transform" onclick={() => goToSubsidyPage("Medical")}>
		<div class="stat-title">Medical</div>
		<div class="stat-value text-success">{formatCurrency(medicalTotal)}</div>
	</button>
	{/if}
</div>
{/if}

<div class="flex justify-end mb-6">
	<button class="btn btn-primary" onclick={() => showSubsidy = true} disabled={remainingBalance <= 0}><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" /></svg>Distribute Budget</button>
</div>

<div class="bg-base-100 border border-base-200 rounded-box shadow-sm">
	<div class="px-4 pt-4 pb-2 text-lg font-semibold">Allocations</div>
	<div class="px-4 pb-4">
		<div class="overflow-x-auto">
			<table class="table table-sm table-zebra">
				<thead>
					<tr>
						<th>Date</th>
						<th>Reference</th>
						<th>Particulars</th>
						<th>From</th>
						<th class="text-right">Amount</th>
					</tr>
				</thead>
				<tbody>
					{#each data.allocations as alloc}
						<tr class="hover">
							<td class="font-mono text-xs text-base-content/60">{formatDate(alloc.budgetDate)}</td>
							<td class="font-mono text-xs">{alloc.budgetCode}</td>
							<td>{alloc.description || alloc.budgetDescription}</td>
							<td class="text-xs">{alloc.budgetSource}</td>
							<td class="text-right font-mono">{formatCurrency(alloc.debit)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

{#if data.allocations.length === 0}
	<div class="flex flex-col items-center justify-center py-16 text-base-content/40">
		<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1" stroke="currentColor" class="size-12 mb-3"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m6 4.125l2.25 2.25m0 0l2.25 2.25M12 13.875l2.25-2.25M12 13.875l-2.25 2.25M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" /></svg>
		<p class="text-sm">No allocations for this office yet.</p>
	</div>
{/if}

{:else}
	<h1 class="text-3xl font-bold text-error">Office not found</h1>
{/if}

<SubsidyAssignment open={showSubsidy} onClose={() => showSubsidy = false} onSave={onSave} officeId={data.office._id} budgetId={budgetId} remainingBalance={remainingBalance} office={data.office} />
