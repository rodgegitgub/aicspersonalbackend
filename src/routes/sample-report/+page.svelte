<script lang="ts">
	let { data } = $props();

	let subsidyAssignments = $derived<Record<string, Array<{ subsidyType: string; amount: number }>>>(
		data.subsidies.reduce((m: any, s: any) => {
			if (!m[s.officeId]) m[s.officeId] = [];
			m[s.officeId].push(s);
			return m;
		}, {} as Record<string, Array<{ subsidyType: string; amount: number }>>)
	);

	const fmt = (n: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(n);

	function fmtDate(d: any) {
		if (!d) return "—";
		const date = new Date(d);
		if (isNaN(date.getTime())) return "—";
		return date.toLocaleDateString("en-PH", { month: "2-digit", day: "2-digit", year: "2-digit" });
	}

	let officeMap = $derived(
		data.offices.reduce<Record<string, string>>((m, o) => { m[o._id] = o.name; return m; }, {})
	);

	let perOfficeDistros = $derived(
		data.distributions.reduce<Record<string, number>>((m, d) => {
			m[d.office_id] = (m[d.office_id] || 0) + (Number(d.amount) || 0);
			return m;
		}, {} as Record<string, number>)
	);

	let perOfficeSubsidies = $derived(
		data.offices.map(o => {
			const items = subsidyAssignments[o._id] || [];
			const byType: Record<string, number> = {};
			let total = 0;
			for (const item of items) {
				byType[item.subsidyType] = (byType[item.subsidyType] || 0) + item.amount;
				total += item.amount;
			}
			return { officeId: o._id, officeName: o.name, byType, total };
		})
	);

	let totalSubsidized = $derived(
		perOfficeSubsidies.reduce((s, o) => s + o.total, 0)
	);
</script>

<svelte:head>
	<title>Sample Report — {data.budgetYear?.title || 'N/A'}</title>
</svelte:head>

<div class="max-w-5xl mx-auto">
	<div class="flex items-center justify-between mb-6">
		<div>
			<h1 class="text-2xl font-bold">Sample Report</h1>
			<p class="text-sm text-base-content/60">{data.budgetYear?.title} {data.budgetYear?.year}</p>
		</div>
		<a href="/dashboard?budgetId={data.budgetId}" class="btn btn-outline btn-primary btn-sm">Back to Dashboard</a>
	</div>

	<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
		<div class="stat bg-base-100 border border-primary/20 rounded-box">
			<div class="stat-title">Total Budget</div>
			<div class="stat-value">{fmt(data.totalDebit)}</div>
		</div>
		<div class="stat bg-base-100 border border-info/20 rounded-box">
			<div class="stat-title">Distributed to Offices</div>
			<div class="stat-value text-info">{fmt(data.totalCredit)}</div>
		</div>
		<div class="stat bg-base-100 border border-success/20 rounded-box">
			<div class="stat-title">Subsidized to Beneficiaries</div>
			<div class="stat-value text-success">{fmt(totalSubsidized)}</div>
		</div>
	</div>

	{#if data.aicsEntries.length === 0}
		<div class="flex flex-col items-center justify-center py-16 text-base-content/40">
			<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1" stroke="currentColor" class="size-12 mb-3"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zm0 9.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zm0 9.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" /></svg>
			<p class="text-sm">No data for this budget year.</p>
		</div>
	{:else}

	<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mb-4">
		<div class="px-4 pt-4 pb-2 text-lg font-semibold">AICS Budget Entries</div>
		<div class="px-4 pb-4">
			<div class="overflow-x-auto">
				<table class="table table-sm table-zebra">
					<thead>
						<tr>
							<th>Date</th>
							<th>Reference</th>
							<th>Particulars</th>
							<th class="text-right">Amount (₱)</th>
						</tr>
					</thead>
					<tbody>
						{#each data.aicsEntries as entry}
							<tr class="hover">
								<td class="font-mono text-xs">{fmtDate(entry.created_at ?? entry.createdAt)}</td>
								<td class="font-mono text-xs">{entry.code}</td>
								<td>{entry.description}</td>
								<td class="text-right font-mono">{fmt(entry.amount)}</td>
							</tr>
						{/each}
					</tbody>
					<tfoot>
						<tr class="font-semibold border-t-2 border-base-300">
							<td colspan="3" class="text-sm">Total</td>
							<td class="text-right font-mono">{fmt(data.totalDebit)}</td>
						</tr>
					</tfoot>
				</table>
			</div>
		</div>
	</div>

	<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mb-4">
		<div class="px-4 pt-4 pb-2 text-lg font-semibold">Office Distributions &amp; Subsidy Breakdown</div>
		<div class="px-4 pb-4">
			<div class="overflow-x-auto">
				<table class="table table-sm table-zebra">
					<thead>
						<tr>
							<th>Office</th>
							<th class="text-right">Allocated (₱)</th>
							<th class="text-right">Financial</th>
							<th class="text-right">Burial</th>
							<th class="text-right">Medical</th>
							<th class="text-right">Total Subsidized</th>
							<th class="text-right">Remaining</th>
						</tr>
					</thead>
					<tbody>
						{#each perOfficeSubsidies as off}
							{@const allocated = perOfficeDistros[off.officeId] || 0}
							<tr class="hover">
								<td>{off.officeName}</td>
								<td class="text-right font-mono">{fmt(allocated)}</td>
								<td class="text-right font-mono text-primary">{off.byType['Financial'] ? fmt(off.byType['Financial']) : '—'}</td>
								<td class="text-right font-mono text-info">{off.byType['Burial'] ? fmt(off.byType['Burial']) : '—'}</td>
								<td class="text-right font-mono text-success">{off.byType['Medical'] ? fmt(off.byType['Medical']) : '—'}</td>
								<td class="text-right font-mono font-semibold">{off.total > 0 ? fmt(off.total) : '—'}</td>
								<td class="text-right font-mono {allocated - off.total >= 0 ? 'text-base-content/60' : 'text-error'}">{fmt(allocated - off.total)}</td>
							</tr>
						{/each}
					</tbody>
					<tfoot>
						<tr class="font-semibold border-t-2 border-base-300">
							<td class="text-sm">Total</td>
							<td class="text-right font-mono">{fmt(data.totalCredit)}</td>
							<td class="text-right font-mono text-primary">{fmt(perOfficeSubsidies.reduce((s, o) => s + (o.byType['Financial'] || 0), 0))}</td>
							<td class="text-right font-mono text-info">{fmt(perOfficeSubsidies.reduce((s, o) => s + (o.byType['Burial'] || 0), 0))}</td>
							<td class="text-right font-mono text-success">{fmt(perOfficeSubsidies.reduce((s, o) => s + (o.byType['Medical'] || 0), 0))}</td>
							<td class="text-right font-mono">{fmt(totalSubsidized)}</td>
							<td class="text-right font-mono">{fmt(data.totalCredit - totalSubsidized)}</td>
						</tr>
					</tfoot>
				</table>
			</div>
		</div>
	</div>
	{/if}
</div>
