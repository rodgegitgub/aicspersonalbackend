<script lang="ts">
	import { page } from "$app/stores";
	import AddClaim from "$lib/modals/AddClaim.svelte";

	let { data } = $props();

	let budgetId = $derived($page.url.searchParams.get("budgetId") ?? "");
	let showAddClaim = $state(false);

	const fmt = (n: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(n);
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
		<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
			<div>
				<div class="text-xs font-medium uppercase tracking-wider text-base-content/50 mb-1">Office</div>
				<div class="text-lg font-semibold">{data.office?.name || '—'}</div>
			</div>
			<div>
				<div class="text-xs font-medium uppercase tracking-wider text-base-content/50 mb-1">Total {data.type} Amount</div>
				<div class="text-2xl font-bold text-primary">{fmt(data.totalAmount)}</div>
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
				<table class="table table-sm">
					<thead>
						<tr>
							<th>Patient Name</th>
							<th>Claimant Name</th>
							<th>Date Applied</th>
							<th class="text-right">Amount</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td class="text-base-content/40 text-center" colspan="4">No claims recorded yet</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>
	</div>
</div>

<AddClaim open={showAddClaim} onClose={() => showAddClaim = false} budgetYear={data.budgetYear} office={data.office} subsidyType={data.type} />
