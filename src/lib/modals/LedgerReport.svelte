<script lang="ts">
	let dialog: HTMLDialogElement;

	let { open, onClose, budgetYear, aicsEntries, officeDistributions, offices, totalDebit, totalCredit, totalBalance }: {
		open: boolean;
		onClose: () => void;
		budgetYear: any;
		aicsEntries: Array<any>;
		officeDistributions: Array<any>;
		offices: Array<any>;
		totalDebit: number;
		totalCredit: number;
		totalBalance: number;
	} = $props();

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	$effect(() => {
		if (open && dialog) dialog.showModal();
	});

	const fmt = (n: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(n);

	const fmtNoSign = (n: number) =>
		new Intl.NumberFormat("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

	function fmtDate(d: any) {
		if (!d) return "—";
		const date = new Date(d);
		if (isNaN(date.getTime())) return "—";
		return date.toLocaleDateString("en-PH", { month: "2-digit", day: "2-digit", year: "2-digit" });
	}

	let officeMap = $derived(
		offices.reduce<Record<string, string>>((m, o) => { m[o._id] = o.name; return m; }, {})
	);

	let creditByBudgetId = $derived(
		officeDistributions.reduce<Record<string, number>>((map, d) => {
			map[d.budget_id] = (map[d.budget_id] || 0) + (Number(d.amount) || 0);
			return map;
		}, {})
	);

	let perOfficeTotals = $derived(
		officeDistributions.reduce<Record<string, { amount: number }>>((map, d) => {
			if (!map[d.office_id]) map[d.office_id] = { amount: 0 };
			map[d.office_id].amount += (Number(d.amount) || 0);
			return map;
		}, {} as Record<string, { amount: number }>)
	);

	let sortedOffices = $derived(
		Object.entries(perOfficeTotals).sort((a, b) => b[1].amount - a[1].amount)
	);

	let allOfficeIds = $derived(offices.map(o => o._id));
</script>

<dialog class="modal" bind:this={dialog} onclose={onClose}>
	<div class="modal-box max-w-4xl p-0 overflow-hidden">
		<div class="bg-primary px-6 py-4 flex items-center justify-between">
			<div class="flex items-center gap-3">
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6 text-primary-content"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5m.75-9 3-3 2.148 2.148A12.061 12.061 0 0 1 16.5 7.605" /></svg>
				<h3 class="text-lg font-bold text-primary-content">Ledger Report</h3>
			</div>
			<form method="dialog">
				<button type="submit" class="btn btn-sm btn-circle btn-ghost text-primary-content/70 hover:text-primary-content" aria-label="Close" onclick={handleClose}>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 18L18 6M6 6l12 12" /></svg>
				</button>
			</form>
		</div>

		<div class="px-6 py-5 max-h-[70vh] overflow-y-auto font-mono text-xs leading-relaxed">
			<div class="text-center mb-5 font-sans">
				<div class="text-base font-bold tracking-tight">ASSISTANCE TO INDIVIDUALS IN CRISIS SITUATIONS</div>
				<div class="text-sm font-semibold">AICS — BISLIG CITY</div>
				<div class="text-sm font-bold mt-1">LEDGER REPORT</div>
				<div class="text-xs text-base-content/60 mt-0.5">Budget Year: {budgetYear?.title} {budgetYear?.year}</div>
			</div>

			<div class="overflow-x-auto">
				<table class="w-full border-collapse">
					<thead>
						<tr class="border-b border-base-300">
							<th class="text-left py-1 pr-2 font-semibold">DATE</th>
							<th class="text-left py-1 pr-2 font-semibold">REFERENCE</th>
							<th class="text-left py-1 pr-2 font-semibold">PARTICULARS</th>
							<th class="text-right py-1 pl-2 font-semibold text-primary">DEBIT (₱)</th>
							<th class="text-right py-1 pl-2 font-semibold text-info">CREDIT (₱)</th>
							<th class="text-right py-1 pl-2 font-semibold">BALANCE (₱)</th>
						</tr>
						<tr class="border-b border-base-200">
							<td colspan="6" class="py-0.5 text-base-content/40">───</td>
						</tr>
					</thead>
					<tbody>
						<tr class="border-b border-base-200 bg-primary/5">
							<td colspan="6" class="py-1 font-bold text-primary">─── AICS BUDGET ENTRIES ───</td>
						</tr>
						{#each aicsEntries as entry}
							{@const credit = creditByBudgetId[entry._id] || 0}
							{@const balance = (Number(entry.amount) || 0) - credit}
							<tr>
								<td class="py-0.5 pr-2 whitespace-nowrap">{fmtDate(entry.created_at ?? entry.createdAt)}</td>
								<td class="py-0.5 pr-2 whitespace-nowrap">{entry.code}</td>
								<td class="py-0.5 pr-2">{entry.description}</td>
								<td class="py-0.5 pl-2 text-right whitespace-nowrap text-primary font-medium">{fmt(entry.amount)}</td>
								<td class="py-0.5 pl-2 text-right whitespace-nowrap text-info">{credit > 0 ? fmt(credit) : '—'}</td>
								<td class="py-0.5 pl-2 text-right whitespace-nowrap font-semibold">{fmt(balance)}</td>
							</tr>
						{/each}
						<tr class="border-t border-base-300 font-semibold bg-primary/5">
							<td colspan="3" class="py-1 pr-2 text-primary">Total AICS Debits</td>
							<td class="py-1 pl-2 text-right text-primary">{fmt(totalDebit)}</td>
							<td class="py-1 pl-2 text-right">—</td>
							<td class="py-1 pl-2 text-right">{fmt(totalBalance)}</td>
						</tr>
						<tr class="border-b border-base-200">
							<td colspan="6" class="py-0.5"></td>
						</tr>
						<tr class="border-b border-base-200 bg-info/5">
							<td colspan="6" class="py-1 font-bold text-info">─── OFFICE DISTRIBUTIONS ───</td>
						</tr>
						{#each officeDistributions as d}
							<tr>
								<td colspan="2" class="py-0.5 pr-2"></td>
								<td class="py-0.5 pr-2">{officeMap[d.office_id] || d.office_id}</td>
								<td class="py-0.5 pl-2 text-right whitespace-nowrap">—</td>
								<td class="py-0.5 pl-2 text-right whitespace-nowrap text-info">{fmt(d.amount)}</td>
								<td class="py-0.5 pl-2"></td>
							</tr>
						{/each}
						{#if officeDistributions.length === 0}
							<tr>
								<td colspan="6" class="py-1 text-center text-base-content/40">No distributions recorded</td>
							</tr>
						{/if}
						<tr class="border-t border-base-300 font-semibold bg-info/5">
							<td colspan="3" class="py-1 pr-2 text-info">Total Allocated to Offices</td>
							<td class="py-1 pl-2 text-right">—</td>
							<td class="py-1 pl-2 text-right text-info">{fmt(totalCredit)}</td>
							<td class="py-1 pl-2"></td>
						</tr>
						<tr class="border-b border-base-200">
							<td colspan="6" class="py-0.5"></td>
						</tr>
						<tr class="border-b border-base-200 bg-warning/5">
							<td colspan="6" class="py-1 font-bold text-warning">─── GRAND TOTALS ───</td>
						</tr>
						<tr>
							<td colspan="3" class="py-0.5 pr-2">TOTAL</td>
							<td class="py-0.5 pl-2 text-right font-semibold text-primary">{fmt(totalDebit)}</td>
							<td class="py-0.5 pl-2"></td>
							<td class="py-0.5 pl-2"></td>
						</tr>
						<tr>
							<td colspan="3" class="py-0.5 pr-2">Less: Allocated to Offices</td>
							<td class="py-0.5 pl-2 text-right text-warning">({fmt(totalCredit)})</td>
							<td class="py-0.5 pl-2"></td>
							<td class="py-0.5 pl-2"></td>
						</tr>
						<tr class="border-t-2 border-base-300 font-bold">
							<td colspan="3" class="py-1 pr-2 text-base-content">REMAINING BALANCE</td>
							<td class="py-1 pl-2"></td>
							<td class="py-1 pl-2"></td>
							<td class="py-1 pl-2 text-right {totalBalance >= 0 ? 'text-success' : 'text-error'}">{fmt(totalBalance)}</td>
						</tr>
						<tr>
							<td colspan="6" class="py-1"></td>
						</tr>
						<tr class="border-b border-base-200 bg-secondary/5">
							<td colspan="6" class="py-1 font-bold text-secondary">─── PER-OFFICE BREAKDOWN ───</td>
						</tr>
					</tbody>
				</table>

				<table class="w-full border-collapse mt-1">
					<thead>
						<tr class="border-b border-base-300">
							<th class="text-left py-1 pr-2 font-semibold">OFFICE</th>
							<th class="text-right py-1 pl-2 font-semibold">AMOUNT</th>
							<th class="text-right py-1 pl-2 font-semibold">% SHARE</th>
						</tr>
					</thead>
					<tbody>
						{#each sortedOffices as [officeId, { amount }]}
							{@const share = totalCredit > 0 ? (amount / totalCredit) * 100 : 0}
							<tr>
								<td class="py-0.5 pr-2">{officeMap[officeId] || officeId}</td>
								<td class="py-0.5 pl-2 text-right whitespace-nowrap">{fmt(amount)}</td>
								<td class="py-0.5 pl-2 text-right whitespace-nowrap">{share.toFixed(1)}%</td>
							</tr>
						{/each}
						{#each offices as office}
							{#if !perOfficeTotals[office._id]}
								<tr>
									<td class="py-0.5 pr-2 text-base-content/50">{office.name}</td>
									<td class="py-0.5 pl-2 text-right text-base-content/50">—</td>
									<td class="py-0.5 pl-2 text-right text-base-content/50">—</td>
								</tr>
							{/if}
						{/each}
						<tr class="border-t-2 border-base-300 font-semibold">
							<td class="py-1 pr-2">TOTAL</td>
							<td class="py-1 pl-2 text-right">{totalCredit > 0 ? fmt(totalCredit) : '—'}</td>
							<td class="py-1 pl-2 text-right">{totalCredit > 0 ? '100%' : '—'}</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>

		<div class="border-t border-base-200 px-6 py-4 flex justify-end">
			<button type="button" class="btn btn-outline btn-primary" onclick={handleClose}>Close</button>
		</div>
	</div>
</dialog>
