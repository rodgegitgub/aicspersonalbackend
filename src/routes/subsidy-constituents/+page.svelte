<script lang="ts">
	import { page } from "$app/stores";
	import { invalidateAll } from "$app/navigation";
	import AddClaim from "$lib/modals/AddClaim.svelte";

	let { data } = $props();

	let budgetId = $derived($page.url.searchParams.get("budgetId") ?? "");
	let showAddClaim = $state(false);
	let saving = $state(false);

	let totalClaimed = $derived(data.claims.reduce((s: number, c: any) => s + (c.amountDisbursed || 0), 0));
	let remainingBalance = $derived(data.totalAmount - totalClaimed);

	let nameMap = $derived(
		(data.constituents || []).reduce((map: Record<string, string>, c: any) => {
			const hoName = [c.hoh_firstname, c.hoh_middlename, c.hoh_lastname, c.hoh_suffix].filter(Boolean).join(" ");
			if (hoName) map[c._id] = hoName;
			if (c.hoh_dependents) {
				for (const d of c.hoh_dependents) {
					const dn = [d.depend_firstname, d.depend_middlename, d.depend_lastname, d.depend_ext].filter(Boolean).join(" ");
					if (dn && (d as any)._id) map[(d as any)._id] = dn;
				}
			}
			return map;
		}, {})
	);

	const fmt = (n: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(n);

	const fmtDate = (d: string) => {
		if (!d) return "—";
		const date = new Date(d);
		return date.toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
	};

	async function handleSaveClaim(claim: any) {
		console.log("AddClaim captured data:", JSON.stringify(claim, null, 2));
		saving = true;
		try {
			const res = await fetch("http://localhost:2036/aics-sys/api/claim", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(claim)
			});
			if (!res.ok) throw new Error("Failed to save");
			await invalidateAll();
		} catch (err) {
			console.error("Save failed:", err);
		} finally {
			saving = false;
			showAddClaim = false;
		}
	}
</script>

<svelte:head>
	<title>{data.type} — {data.budgetYear?.title || 'N/A'}</title>
</svelte:head>

<div class="max-w-5xl mx-auto">
	<div class="flex items-center justify-between mb-6">
		<div>
			<h1 class="text-2xl font-bold">{data.type}</h1>
			<p class="text-sm text-base-content/60">{data.budgetYear ? `${data.budgetYear.title} ${data.budgetYear.year}` : '—'}</p>
		</div>
		<div>
			<a href="/office-page/{data.office?._id}?budgetId={budgetId}" class="btn btn-outline btn-primary btn-sm">Back to Office</a>
		</div>
	</div>

	<div class="bg-base-100 border border-base-200 rounded-box shadow-sm p-6 mb-6">
		<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
			<div>
				<div class="text-xs font-medium uppercase tracking-wider text-base-content/50 mb-1">Office</div>
				<div class="text-lg font-semibold">{data.office?.name || '—'}</div>
			</div>
			<div>
				<div class="text-xs font-medium uppercase tracking-wider text-base-content/50 mb-1">Total {data.type} Amount</div>
				<div class="text-2xl font-bold text-primary">{fmt(data.totalAmount)}</div>
			</div>
			<div>
				<div class="text-xs font-medium uppercase tracking-wider text-base-content/50 mb-1">Remaining</div>
				<div class="text-2xl font-bold {remainingBalance >= 0 ? 'text-success' : 'text-error'}">{fmt(remainingBalance)}</div>
			</div>
		</div>
	</div>

	<div class="bg-base-100 border border-base-200 rounded-box shadow-sm">
		<div class="px-4 pt-4 pb-2 text-lg font-semibold flex items-center justify-between">
			{data.type} Claims
			<button class="btn btn-outline btn-primary btn-sm" onclick={() => showAddClaim = true}>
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
						{#each data.claims as c}
							<tr>
								<td class="font-medium">{nameMap[c.patientID] || "—"}</td>
								<td>{nameMap[c.claimantID] || "—"}</td>
								<td>{fmtDate(c.dateApplied)}</td>
								<td class="text-right font-mono">{fmt(c.amountDisbursed || c.amountRequested)}</td>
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
</div>

<AddClaim open={showAddClaim} onClose={() => showAddClaim = false} onSave={handleSaveClaim} budgetYear={data.budgetYear} office={data.office} subsidyType={data.type} subsidies={data.subsidies} constituents={data.constituents} />
