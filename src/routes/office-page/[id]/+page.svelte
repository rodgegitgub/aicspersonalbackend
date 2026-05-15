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

	let financialRemaining = $derived(financialTotal - (data.claimedFinancial || 0));
	let burialRemaining = $derived(burialTotal - (data.claimedBurial || 0));
	let medicalRemaining = $derived(medicalTotal - (data.claimedMedical || 0));

	const formatCurrency = (n: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(n);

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

{#if data.office.financial || data.office.burial || data.office.medical}
<div class="divider my-2"></div>

<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
	{#if data.office.financial}
	<button class="stat bg-primary/10 border border-primary/20 rounded-box text-left cursor-pointer hover:scale-[1.02] transition-transform" onclick={() => goToSubsidyPage("Financial")}>
		<div class="stat-title">Financial Remaining</div>
		<div class="stat-value text-primary">{formatCurrency(financialRemaining)}</div>
		<div class="stat-desc">of {formatCurrency(financialTotal)} total</div>
	</button>
	{/if}
	{#if data.office.burial}
	<button class="stat bg-info/10 border border-info/20 rounded-box text-left cursor-pointer hover:scale-[1.02] transition-transform" onclick={() => goToSubsidyPage("Burial")}>
		<div class="stat-title">Burial Remaining</div>
		<div class="stat-value text-info">{formatCurrency(burialRemaining)}</div>
		<div class="stat-desc">of {formatCurrency(burialTotal)} total</div>
	</button>
	{/if}
	{#if data.office.medical}
	<button class="stat bg-success/10 border border-success/20 rounded-box text-left cursor-pointer hover:scale-[1.02] transition-transform" onclick={() => goToSubsidyPage("Medical")}>
		<div class="stat-title">Medical Remaining</div>
		<div class="stat-value text-success">{formatCurrency(medicalRemaining)}</div>
		<div class="stat-desc">of {formatCurrency(medicalTotal)} total</div>
	</button>
	{/if}
</div>
{/if}

<div class="flex justify-end gap-2 mb-6">
	<a href="/office-ledger/{data.office._id}?budgetId={data.budgetId}" class="btn btn-outline btn-info btn-sm">
		<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5m.75-9 3-3 2.148 2.148A12.061 12.061 0 0 1 16.5 7.605" /></svg>
		Office Ledger
	</a>
	<button class="btn btn-primary" onclick={() => showSubsidy = true} disabled={remainingBalance <= 0}><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" /></svg>Distribute Budget</button>
</div>



{:else}
	<h1 class="text-3xl font-bold text-error">Office not found</h1>
{/if}

<SubsidyAssignment open={showSubsidy} onClose={() => showSubsidy = false} onSave={onSave} officeId={data.office._id} budgetId={budgetId} remainingBalance={remainingBalance} office={data.office} />
