<script lang="ts">
	let { data } = $props();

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

	const subsidyTypeMap = $derived(
		(data.subsidies || []).reduce((map: Record<string, string>, s: any) => {
			map[s._id] = s.subsidyType;
			return map;
		}, {} as Record<string, string>)
	);

	function buildEntries() {
		const list: { date: string; description: string; debit: number; credit: number; type: string }[] = [];
		for (const a of data.allocations || []) {
			list.push({
				date: a.budgetDate || a.date || "",
				description: "Allocation — " + (a.budgetCode || "") + (a.budgetDescription ? " - " + a.budgetDescription : ""),
				debit: Number(a.debit) || 0,
				credit: 0,
				type: "allocation"
			});
		}
		for (const c of data.claims || []) {
			const subId = c.subsidyID?._id || c.subsidyID;
			const subType = subsidyTypeMap[subId] || "";
			const patientName = nameMap[c.patientID] || "—";
			list.push({
				date: c.dateApplied || "",
				description: "Claim — " + patientName + (subType ? " (" + subType + ")" : ""),
				debit: 0,
				credit: Number(c.amountDisbursed) || 0,
				type: "claim"
			});
		}
		list.sort((a, b) => {
			if (!a.date && !b.date) return 0;
			if (!a.date) return -1;
			if (!b.date) return 1;
			return new Date(a.date).getTime() - new Date(b.date).getTime();
		});
		return list;
	}

	const entries = $derived(buildEntries());

	function buildBalance(list: typeof entries) {
		let running = 0;
		return list.map(e => {
			running = running + e.debit - e.credit;
			return { ...e, balance: running };
		});
	}

	const entriesWithBalance = $derived(buildBalance(entries));

	const totalDebit = $derived(entries.reduce((s, e) => s + e.debit, 0));
	const totalCredit = $derived(entries.reduce((s, e) => s + e.credit, 0));

	const fmt = (n: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(n);

	const fmtDate = (d: string) => {
		if (!d) return "—";
		const date = new Date(d);
		if (isNaN(date.getTime())) return "—";
		return date.toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
	};
</script>

<svelte:head>
	<title>{data.office?.name || "Office"} Ledger</title>
</svelte:head>

<div class="max-w-5xl mx-auto">
	<div class="flex items-center justify-between mb-6">
		<div>
			<h1 class="text-2xl font-bold">Office Ledger</h1>
			<p class="text-sm text-base-content/60">
				{data.office?.name || "—"}
				{#if data.selectedBudgetYear}
					&middot; {data.selectedBudgetYear.title} {data.selectedBudgetYear.year}
				{/if}
			</p>
		</div>
		<a href="/office-page/{data.office?._id}?budgetId={data.budgetId}" class="btn btn-outline btn-primary btn-sm">Back to Office</a>
	</div>

	<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
		<div class="stat bg-base-100 border border-success/20 rounded-box">
			<div class="stat-title">Total Allocations</div>
			<div class="stat-value text-success">{fmt(totalDebit)}</div>
		</div>
		<div class="stat bg-base-100 border border-error/20 rounded-box">
			<div class="stat-title">Total Disbursed</div>
			<div class="stat-value text-error">{fmt(totalCredit)}</div>
		</div>
		<div class="stat bg-base-100 border border-primary/20 rounded-box">
			<div class="stat-title">Balance</div>
			<div class="stat-value text-primary">{fmt(totalDebit - totalCredit)}</div>
		</div>
	</div>

	<div class="bg-base-100 border border-base-200 rounded-box shadow-sm">
		<div class="px-4 pt-4 pb-2 text-lg font-semibold">Transactions</div>
		<div class="px-4 pb-4">
			<div class="overflow-x-auto">
				<table class="table table-sm table-zebra">
					<thead>
						<tr>
							<th>Date</th>
							<th>Particulars</th>
							<th class="text-right">Debit</th>
							<th class="text-right">Credit</th>
							<th class="text-right">Balance</th>
						</tr>
					</thead>
					<tbody>
						{#each entriesWithBalance as e}
							<tr class="hover">
								<td class="font-mono text-xs text-base-content/60 whitespace-nowrap">{fmtDate(e.date)}</td>
								<td class="{e.type === 'allocation' ? 'font-medium' : 'text-base-content/80'}">{e.description}</td>
								<td class="text-right font-mono text-success">{e.debit ? fmt(e.debit) : ''}</td>
								<td class="text-right font-mono text-error">{e.credit ? fmt(e.credit) : ''}</td>
								<td class="text-right font-mono font-semibold">{fmt(e.balance)}</td>
							</tr>
						{:else}
							<tr>
								<td class="text-base-content/40 text-center py-16" colspan="5">
									<div class="flex flex-col items-center gap-2">
										<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1" stroke="currentColor" class="size-10"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5m.75-9 3-3 2.148 2.148A12.061 12.061 0 0 1 16.5 7.605" /></svg>
										<p class="text-sm">No transactions recorded yet.</p>
									</div>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	</div>
</div>
