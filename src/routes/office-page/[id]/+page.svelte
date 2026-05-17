<script lang="ts">
	import { page } from "$app/stores";
	import { invalidateAll } from "$app/navigation";
	import { currentUser } from "$lib/stores/auth";
	import SubsidyAssignment from "$lib/modals/SubsidyAssignment.svelte";
	import AddClaim from "$lib/modals/AddClaim.svelte";

	interface PageData {
		office: any;
		allocations: any[];
		totalDebit: number;
		selectedBudgetYear: any;
		budgetId: string;
		subsidies: any[];
		claimedFinancial: number;
		claimedBurial: number;
		claimedMedical: number;
		officeClaims: any[];
		constituents: any[];
	}

	let { data }: { data: PageData } = $props();

	let showSubsidy = $state(false);
	let showAddClaim = $state(false);
	let budgetId = $derived($page.url.searchParams.get("budgetId") ?? "");
	let selectedType = $state("");
	let user = $state<Record<string, unknown> | null>(null);
	currentUser.subscribe((u) => { user = u; });

	let distributions = $state<Array<{ _id: string; subsidyType: string; amount: number; officeId: string; budgetId: string }>>([]);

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

	const nameMap = $derived(
		(data.constituents || []).reduce((map: Record<string, string>, c: any) => {
			const ho = [c.hoh_firstname, c.hoh_middlename, c.hoh_lastname, c.hoh_suffix].filter(Boolean).join(" ");
			if (ho) map[c._id] = ho;
			if (c.hoh_dependents) {
				for (const d of c.hoh_dependents) {
					const dn = [d.depend_firstname, d.depend_middlename, d.depend_lastname, d.depend_ext].filter(Boolean).join(" ");
					if (dn && d._id) map[d._id] = dn;
				}
			}
			return map;
		}, {})
	);

	const selectedSubsidies = $derived(
		selectedType ? (distributions || []).filter(d => d.subsidyType === selectedType) : []
	);

	const selectedSubsidyIds = $derived(selectedSubsidies.map(s => s._id).filter(Boolean));

	const filteredClaims = $derived(
		selectedSubsidyIds.length > 0
			? (data.officeClaims || []).filter((c: any) => selectedSubsidyIds.includes(c.subsidyID?._id || c.subsidyID))
			: []
	);

	let claimedPatientIds = $derived(filteredClaims.map((c: any) => c.patientID?.toString ? c.patientID.toString() : c.patientID).filter(Boolean));

	const totalClaimed = $derived(filteredClaims.reduce((s: number, c: any) => s + (c.amountDisbursed || 0), 0));
	const remainingBalanceForType = $derived(
		selectedSubsidies.reduce((s, d) => s + d.amount, 0) - totalClaimed
	);

	const fmtDate = (d: string) => {
		if (!d) return "—";
		const date = new Date(d);
		if (isNaN(date.getTime())) return "—";
		return date.toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
	};

	function toggleType(type: string) {
		selectedType = selectedType === type ? "" : type;
	}

	async function handleSaveClaim(claim: any) {
		try {
			const res = await fetch("http://localhost:2036/aics-sys/api/claim", {
				method: "POST",
				headers: { "Content-Type": "application/json", "x-user-id": user?._id as string || "", "x-user-name": user?.name as string || "" },
				body: JSON.stringify(claim)
			});
			if (!res.ok) throw new Error("Failed to save");
			await invalidateAll();
		} catch (err) {
			console.error("Save failed:", err);
		} finally {
			showAddClaim = false;
		}
	}

	async function onSave(subsidyData: { subsidyType: string; amount: number; officeId: string; budgetId: string }) {
		if (!subsidyData.budgetId) {
			alert("Please select a budget year first before distributing allocations.");
			return;
		}
		const res = await fetch("http://localhost:2036/aics-sys/api/subsidy", {
			method: "POST",
			headers: { "Content-Type": "application/json", "x-user-id": user?._id as string || "", "x-user-name": user?.name as string || "" },
			body: JSON.stringify(subsidyData)
		});
		if (!res.ok) {
			const err = await res.json().catch(() => ({}));
			alert("Failed to save: " + (err.error || res.statusText));
			return;
		}
		const result = await res.json();
		if (result.data) {
			distributions = [...distributions, result.data];
		}
	}
</script>

{#if data.office}
<div class="flex items-center justify-between mb-6">
	<div class="flex items-center gap-3">
		<a href="/dashboard?budgetId={data.budgetId}" class="btn btn-ghost btn-sm btn-circle text-base-content/40 hover:text-base-content" aria-label="Back to Dashboard">
			<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5"/></svg>
		</a>
		<div>
			<h1 class="text-2xl font-bold">{data.office.name}</h1>
			<p class="text-sm text-base-content/60">
				{#if data.selectedBudgetYear}
					{data.selectedBudgetYear.title} {data.selectedBudgetYear.year}
				{/if}
			</p>
		</div>
	</div>
</div>

<div class="flex flex-wrap gap-2 mb-4">
	{#if data.office.financial}
	<button class="btn btn-sm {selectedType === 'Financial' ? 'btn-primary' : 'btn-outline btn-primary'}" onclick={() => toggleType("Financial")}>
		Financial
		<span class="font-mono text-xs">{formatCurrency(financialRemaining)}</span>
	</button>
	{/if}
	{#if data.office.burial}
	<button class="btn btn-sm {selectedType === 'Burial' ? 'btn-info' : 'btn-outline btn-info'}" onclick={() => toggleType("Burial")}>
		Burial
		<span class="font-mono text-xs">{formatCurrency(burialRemaining)}</span>
	</button>
	{/if}
	{#if data.office.medical}
	<button class="btn btn-sm {selectedType === 'Medical' ? 'btn-success' : 'btn-outline btn-success'}" onclick={() => toggleType("Medical")}>
		Medical
		<span class="font-mono text-xs">{formatCurrency(medicalRemaining)}</span>
	</button>
	{/if}
	<div class="flex-1"></div>
	<a href="/office-ledger/{data.office._id}?budgetId={data.budgetId}" class="btn btn-sm btn-ghost text-base-content/50 hover:text-base-content">
		<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5m.75-9 3-3 2.148 2.148A12.061 12.061 0 0 1 16.5 7.605" /></svg>
		Ledger
	</a>
	<button class="btn btn-sm btn-primary" onclick={() => showSubsidy = true} disabled={remainingBalance <= 0 || !budgetId}>
		<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" /></svg>
		Distribute
	</button>
</div>

{#if selectedType}
<div class="bg-base-100 border border-base-200 rounded-box shadow-sm">
	<div class="px-4 pt-4 pb-2 text-lg font-semibold flex items-center justify-between">
		<div class="flex items-center gap-3">
			{selectedType} Claims
			<div class="flex items-center gap-3 text-sm font-normal">
				<span class="text-base-content/50">Total: <span class="text-primary font-semibold">{formatCurrency(selectedSubsidies.reduce((s, d) => s + d.amount, 0))}</span></span>
				<span class="text-base-content/50">Remaining: <span class="{remainingBalanceForType >= 0 ? 'text-success' : 'text-error'} font-semibold">{formatCurrency(remainingBalanceForType)}</span></span>
			</div>
		</div>
		<button class="btn btn-primary btn-sm" onclick={() => showAddClaim = true}>
			<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
			Add Claim
		</button>
	</div>
	<div class="px-4 pb-4">
		<div class="overflow-x-auto">
			<table class="table table-sm table-zebra">
				<thead>
					<tr>
						<th>Patient</th>
						<th>Claimant</th>
						<th>Date Applied</th>
						<th class="text-right">Amount</th>
					</tr>
				</thead>
				<tbody>
					{#each filteredClaims as c}
						<tr class="hover">
							<td class="font-medium">{nameMap[c.patientID] || "—"}</td>
							<td>{nameMap[c.claimantID] || "—"}</td>
							<td>{fmtDate(c.dateApplied)}</td>
							<td class="text-right font-mono">{formatCurrency(c.amountDisbursed || c.amountRequested || 0)}</td>
						</tr>
					{:else}
						<tr>
							<td class="text-base-content/40 text-center py-8" colspan="4">
								<div class="flex flex-col items-center gap-2">
									<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1" stroke="currentColor" class="size-8"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
									No claims recorded yet
								</div>
							</td>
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

<SubsidyAssignment open={showSubsidy} onClose={() => showSubsidy = false} onSave={onSave} officeId={data.office._id} budgetId={budgetId} remainingBalance={remainingBalance} office={data.office} />

<AddClaim open={showAddClaim} onClose={() => showAddClaim = false} onSave={handleSaveClaim} budgetYear={data.selectedBudgetYear} office={data.office} subsidyType={selectedType} subsidies={selectedSubsidies} constituents={data.constituents} claimedPatientIds={claimedPatientIds} />
