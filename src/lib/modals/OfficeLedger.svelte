<script lang="ts">
	let dialog: HTMLDialogElement;

	let { open, onClose, entry, officeDistributions, offices }: {
		open: boolean;
		onClose: () => void;
		entry: { _id: string; code: string; description: string; amount: number } | null;
		officeDistributions: Array<{ budget_id: string; office_id: string; amount: number; description: string; createdAt: string }>;
		offices: Array<{ _id: string; name: string }>;
	} = $props();

	let officeMap = $derived(
		offices.reduce<Record<string, string>>((map, o) => { map[o._id] = o.name; return map; }, {})
	);

	let credits = $derived(
		officeDistributions
			.filter((d) => d.budget_id === entry?._id)
			.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
	);

	let groupedByOffice = $derived(
		credits.reduce<Array<{ officeId: string; officeName: string; items: typeof credits; total: number }>>((groups, c) => {
			let group = groups.find((g) => g.officeId === c.office_id);
			if (!group) {
				group = { officeId: c.office_id, officeName: officeMap[c.office_id] || c.office_id, items: [], total: 0 };
				groups.push(group);
			}
			group.items.push(c);
			group.total += Number(c.amount) || 0;
			return groups;
		}, [])
	);

	let totalCredit = $derived(credits.reduce((sum, d) => sum + (Number(d.amount) || 0), 0));
	let remaining = $derived(entry ? (Number(entry.amount) || 0) - totalCredit : 0);

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	function buildRows() {
		let rows = "";
		for (const group of groupedByOffice) {
			rows += `<tr style="background:#f3f4f6;font-weight:600"><td colspan="2">${group.officeName}</td><td style="text-align:right">Total: ${fmtCurrency(group.total)}</td></tr>`;
			for (const item of group.items) {
				rows += `<tr><td style="font-family:monospace;font-size:0.8em">${fmtDate(item.createdAt)}</td><td>${item.description || "—"}</td><td style="text-align:right;font-family:monospace">${fmtCurrency(Number(item.amount) || 0)}</td></tr>`;
			}
		}
		return rows;
	}

	function printHtml(logoUrl: string) {
		const rows = buildRows();
		return `<!DOCTYPE html>
<html>
<head>
	<title>${entry!.code} — ${entry!.description}</title>
	<style>
		body { font-family: 'Times New Roman', Times, serif; padding: 0.5in 0.7in; color: #111; margin: 0; }
		.header { text-align: center; border-bottom: 2px solid #1a4d1a; padding-bottom: 0.75em; margin-bottom: 1em; }
		.header img { width: 70px; height: auto; margin-bottom: 0.35em; }
		.header-text .rep { font-size: 0.75em; letter-spacing: 0.05em; text-transform: uppercase; }
		.header-text .lgu { font-size: 1.1em; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; }
		.header-text .aics { font-size: 0.85em; font-weight: 600; font-style: italic; margin-top: 0.15em; }
		h2 { font-size: 1em; margin: 0 0 0.75em; font-weight: 700; }
		table { width: 100%; border-collapse: collapse; font-size: 0.85em; }
		th { text-align: left; padding: 6px 8px; border-bottom: 2px solid #333; background: #f0f0f0; font-size: 0.8em; text-transform: uppercase; letter-spacing: 0.04em; }
		td { padding: 5px 8px; border-bottom: 1px solid #ccc; }
		th.right, td.right { text-align: right; }
		.summary { margin-top: 1em; border-top: 2px solid #333; padding-top: 0.6em; font-size: 0.85em; }
		.summary div { display: flex; justify-content: space-between; padding: 2px 0; }
		.bold { font-weight: 700; }
		hr { border: none; border-top: 1px solid #999; margin: 0.3em 0; }
	</style>
</head>
<body>
	<div class="header">
		<div class="header-text">
			<img src="${logoUrl}" alt="LGU Bislig" />
			<div class="rep">Republic of the Philippines</div>
			<div class="lgu">LGU Bislig City</div>
			<div class="aics">Assistance to Individuals in Crisis Situations</div>
		</div>
	</div>
	<h2>${entry!.code} — ${entry!.description}</h2>
	<table>
		<thead>
			<tr><th>Date</th><th>Description</th><th class="right">Amount (₱)</th></tr>
		</thead>
		<tbody>
			${rows || '<tr><td colspan="3" style="text-align:center;color:#999;padding:2em">No allocations for this budget entry</td></tr>'}
		</tbody>
	</table>
	<div class="summary">
		<div><span>Debit</span><span>${fmtCurrency(Number(entry!.amount) || 0)}</span></div>
		<div><span>Total Allocated</span><span>${fmtCurrency(totalCredit)}</span></div>
		<hr>
		<div class="bold"><span>Remaining Balance</span><span>${fmtCurrency(remaining)}</span></div>
	</div>
	<div style="margin-top:2em;font-size:0.75em;color:#666;text-align:right">Generated on ${new Date().toLocaleDateString("en-PH", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</div>
</body>
</html>`;
	}

	function handlePrint() {
		if (!entry) return;
		const printWindow = window.open("", "_blank");
		if (!printWindow) return;

		fetch("/lgulogo.png")
			.then((r) => r.blob())
			.then((blob) => {
				const reader = new FileReader();
				reader.onload = () => {
					printWindow.document.write(printHtml(reader.result as string));
					printWindow.document.close();
					printWindow.focus();
					setTimeout(() => printWindow.print(), 200);
				};
				reader.readAsDataURL(blob);
			});
	}

	$effect(() => {
		if (open && dialog) {
			dialog.showModal();
		}
	});

	function fmtDate(d: string) {
		if (!d) return "—";
		const date = new Date(d);
		if (isNaN(date.getTime())) return "—";
		return date.toLocaleDateString("en-PH", { month: "2-digit", day: "2-digit", year: "2-digit" });
	}

	const fmtCurrency = (n: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(n);
</script>

<dialog class="modal" bind:this={dialog} onclose={onClose}>
	<div class="modal-box max-w-3xl print-area">
		<button type="button" class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2 no-print" aria-label="Close" onclick={handleClose}>
			<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M6 18L18 6M6 6l12 12" />
			</svg>
		</button>

		<h3 class="text-lg font-bold mb-4">{entry ? `${entry.code} — ${entry.description}` : "Office Ledger"}</h3>
		{#if entry}

			{#if credits.length === 0}
				<p class="text-center text-base-content/40 py-8">No allocations for this budget entry</p>
			{/if}

			{#each groupedByOffice as group}
				<div class="mb-4 border border-base-200 rounded-box">
					<div class="flex items-center justify-between px-4 py-2 bg-base-200/50 rounded-t-box border-b border-base-200">
						<span class="font-semibold">{group.officeName}</span>
						<span class="text-sm font-mono font-semibold">Total: {fmtCurrency(group.total)}</span>
					</div>
					<div class="overflow-x-auto">
						<table class="table table-sm">
							<thead>
								<tr>
									<th>Date</th>
									<th>Description</th>
									<th class="text-right">Amount (₱)</th>
								</tr>
							</thead>
							<tbody>
								{#each group.items as item}
									<tr>
										<td class="font-mono text-xs">{fmtDate(item.createdAt)}</td>
										<td>{item.description || "—"}</td>
										<td class="text-right font-mono">{fmtCurrency(Number(item.amount) || 0)}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</div>
			{/each}

			<div class="border border-base-200 rounded-box p-4">
				<div class="flex justify-between text-sm py-1">
					<span>Debit</span>
					<span class="font-mono">{fmtCurrency(Number(entry.amount) || 0)}</span>
				</div>
				<div class="flex justify-between text-sm py-1">
					<span>Total Allocated</span>
					<span class="font-mono">{fmtCurrency(totalCredit)}</span>
				</div>
				<div class="divider my-1"></div>
				<div class="flex justify-between font-semibold py-1">
					<span>Remaining Balance</span>
					<span class="font-mono">{fmtCurrency(remaining)}</span>
				</div>
			</div>
		{/if}

		<div class="modal-action no-print">
			<button type="button" class="btn btn-primary hover:text-white btn-sm" onclick={handlePrint}>
				<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v6H6v-6z"/></svg>
				Print
			</button>
			<button type="button" class="btn btn-outline btn-primary btn-sm hover:text-white" onclick={handleClose}>Close</button>
		</div>
	</div>
</dialog>
