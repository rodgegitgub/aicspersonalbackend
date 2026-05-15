<script lang="ts">
	import { goto } from "$app/navigation";
	import { page } from "$app/stores";
	import { enhance } from "$app/forms";
	import { invalidateAll } from "$app/navigation";
	import AddAicsBudgetModal from "$lib/modals/AddAicsBudget.svelte";
	import AllocateModal from "$lib/modals/Allocate.svelte";
	import OfficeLedger from "$lib/modals/OfficeLedger.svelte";
	import SelectBudgetYear from "$lib/modals/SelectBudgetYear.svelte";
	import LedgerReport from "$lib/modals/LedgerReport.svelte";

	let { data } = $props();

	let selectedBudgetYearId = $state($page.url.searchParams.get("budgetId") ?? "");
	let showAicsModal = $state(false);
	let showAllocateModal = $state(false);
	let allocateBudgetId = $state("");
	let showOfficeLedger = $state(false);
	let officeLedgerEntry = $state<any>(null);
	let showSelectModal = $state(!selectedBudgetYearId);
	let showLedgerReport = $state(false);

	let selectedBudgetYear = $derived(
		data.budgetYears.find((y: { _id: string }) => y._id === selectedBudgetYearId)
	);

	let isAics = $derived(selectedBudgetYear?.type === "AICS Budget");

	let aicsEntries = $derived(data.aicsDetails.filter((e: { budget_id: string }) => e.budget_id === selectedBudgetYearId));

	let creditByBudgetId = $derived(
		filteredDistributions.reduce<Record<string, number>>((map, d: { budget_id: string; amount: number }) => {
			map[d.budget_id] = (map[d.budget_id] || 0) + (Number(d.amount) || 0);
			return map;
		}, {})
	);

	let selectedEntryBalance = $derived(
		allocateBudgetId
			? (Number(data.aicsDetails.find((e: any) => e._id === allocateBudgetId)?.amount) || 0) - (creditByBudgetId[allocateBudgetId] || 0)
			: null
	);

	let totalAllocated = $derived(aicsEntries.reduce((sum: number, e: { amount: number }) => sum + (Number(e.amount) || 0), 0));

	let aicsEntryIds = $derived(new Set(aicsEntries.map((e: any) => e._id)));

	let filteredDistributions = $derived(
		data.officeDistributions.filter((d: any) => aicsEntryIds.has(d.budget_id))
	);

	let ledgerEntries = $derived(aicsEntries.map((entry: any) => {
		const credit = creditByBudgetId[entry._id] || 0;
		return { entry, credit, balance: (Number(entry.amount) || 0) - credit };
	}));

	let totalDebit = $derived(totalAllocated);
	let totalCredit = $derived(ledgerEntries.reduce((sum: number, e: { credit: number }) => sum + e.credit, 0));
	let totalBalance = $derived(ledgerEntries.reduce((sum: number, e: { balance: number }) => sum + e.balance, 0));

	function formatDate(d: any) {
		if (!d) return "—";
		const date = new Date(d);
		if (isNaN(date.getTime())) return "—";
		return date.toLocaleDateString("en-PH", { month: "2-digit", day: "2-digit", year: "2-digit" });
	}

	const formatCurrency = (n: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(n);

	function onSelectYear(year: any) {
		selectedBudgetYearId = year._id;
		goto(`/dashboard?budgetId=${year._id}`, { replaceState: true });
	}
</script>

<SelectBudgetYear bind:open={showSelectModal} budgetYears={data.budgetYears} onSelect={onSelectYear} onRefresh={() => invalidateAll()} />

<div class="flex items-center justify-between">
	<div>
		<h1 class="text-2xl font-bold">Dashboard</h1>
		<p class="text-sm text-base-content/60 mt-1">
			{selectedBudgetYear ? `${selectedBudgetYear.title} ${selectedBudgetYear.year}` : "Select a budget year"}
			<button class="link link-primary link-hover ml-1 text-xs" onclick={() => showSelectModal = true}>Change</button>
		</p>
	</div>

</div>

{#if selectedBudgetYear && isAics}
<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-6">
	<div class="px-4 pt-4 pb-2 text-lg font-semibold">AICS {selectedBudgetYear.year}</div>
	<div class="px-4 pb-4">
		<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
			<div class="stat bg-primary/10 border border-primary/20 rounded-box transition-all duration-200 hover:shadow-md hover:scale-[1.02]">
				<div class="stat-figure text-primary">
					<span class="text-3xl font-bold">₱</span>
				</div>
				<div class="stat-title">Main Fund</div>
				<div class="stat-value text-primary">{formatCurrency(totalAllocated)}</div>
				<div class="stat-actions"><button class="btn btn-primary btn-sm" onclick={() => showLedgerReport = true}>View Details</button></div>
			</div>
			<div class="stat bg-info/10 border border-info/20 rounded-box transition-all duration-200 hover:shadow-md hover:scale-[1.02]">
				<div class="stat-figure text-info">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-8"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 0 4.5 6h7.5a.75.75 0 0 0 .75-.75v-.75m0 0v-.75a.75.75 0 0 0-.75-.75H4.5a.75.75 0 0 0-.75.75v.75m0 0v14.25" /></svg>
				</div>
				<div class="stat-title">Allocated Funds</div>
				<div class="stat-value text-info">{formatCurrency(totalCredit)}</div>
				<div class="stat-actions"></div>
			</div>
			<div class="stat bg-success/10 border border-success/20 rounded-box transition-all duration-200 hover:shadow-md hover:scale-[1.02]">
				<div class="stat-figure text-success">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-8"><path stroke-linecap="round" stroke-linejoin="round" d="M21 11.25v8.25a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5v-8.25M12 4.5A.75.75 0 0 1 12 3m0 1.5a.75.75 0 0 0 0 1.5m0-1.5v10.5m0 0-3-3m3 3 3-3" /></svg>
				</div>
				<div class="stat-title">Remaining</div>
				<div class="stat-value text-success">{formatCurrency(totalBalance)}</div>
				<div class="stat-actions"></div>
			</div>
		</div>
	</div>
</div>

<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-4">
	<div class="px-4 pt-4 pb-2 text-lg font-semibold flex items-center justify-between">
		AICS Budget Entries
		<button class="btn btn-outline btn-primary btn-sm" onclick={() => showAicsModal = true}><svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>Add AICS Budget</button>
	</div>
	<div class="px-4 pb-1">
		<div class="alert bg-info/10 border border-info/20 rounded-box px-4 py-2.5 text-sm flex items-center gap-2">
			<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 text-info shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" /></svg>
			<span class="text-base-content/80">Click the <strong class="text-info">Reference</strong> code to view distribution details; click <strong class="text-info">Balance</strong> or <strong class="text-info">Remaining Balance</strong> to distribute funds to offices.</span>
		</div>
	</div>
	<div class="px-4 pb-4">
		<div class="overflow-x-auto">
			<table class="table table-sm table-zebra">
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
					{#each ledgerEntries as { entry, credit, balance }}
						<tr class="hover">
							<td class="font-mono text-xs text-base-content/60">{formatDate(entry.created_at ?? entry.createdAt)}</td>
							<td class="font-mono text-xs"><button class="link link-hover" onclick={() => { officeLedgerEntry = entry; showOfficeLedger = true; }}>{entry.code}</button></td>
							<td>{entry.description}</td>
							<td class="text-right font-mono">{formatCurrency(entry.amount)}</td>
							<td class="text-right font-mono {credit > 0 ? 'font-semibold' : 'text-base-content/60'}">{credit > 0 ? formatCurrency(credit) : '—'}</td>
							<td class="text-right font-mono font-semibold link link-primary link-hover cursor-pointer {balance === 0 ? 'text-error' : ''}" onclick={() => { allocateBudgetId = entry._id; showAllocateModal = true; }}>{formatCurrency(balance)}</td>
						</tr>
					{/each}
				</tbody>
				<tfoot>
					<tr class="font-semibold border-t-2 border-base-300">
						<td colspan="3" class="text-sm">Total</td>
						<td class="text-right font-mono">{formatCurrency(totalDebit)}</td>
						<td class="text-right font-mono">{totalCredit > 0 ? formatCurrency(totalCredit) : '—'}</td>
						<td class="text-right font-mono">{formatCurrency(totalBalance)}</td>
					</tr>
				</tfoot>
			</table>
		</div>
	</div>
</div>

<a href="/sample-report?budgetId={selectedBudgetYearId}" class="btn btn-outline btn-primary mt-4">Sample Report</a>

<AddAicsBudgetModal open={showAicsModal} onClose={() => showAicsModal = false} budgetYearId={selectedBudgetYearId} />

<AllocateModal open={showAllocateModal} onClose={() => showAllocateModal = false} budgetId={allocateBudgetId} offices={data.offices} remainingBalance={selectedEntryBalance} />

<OfficeLedger open={showOfficeLedger} onClose={() => showOfficeLedger = false} entry={officeLedgerEntry} officeDistributions={data.officeDistributions} offices={data.offices} />

<LedgerReport
	open={showLedgerReport}
	onClose={() => showLedgerReport = false}
	budgetYear={selectedBudgetYear}
	aicsEntries={aicsEntries}
	officeDistributions={filteredDistributions}
	offices={data.offices}
	totalDebit={totalDebit}
	totalCredit={totalCredit}
	totalBalance={totalBalance}
/>
{/if}

<!-- clear buttons removed -->
