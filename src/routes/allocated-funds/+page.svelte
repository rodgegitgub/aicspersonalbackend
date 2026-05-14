<script lang="ts">
	import { page } from "$app/stores";

	const formatCurrency = (amount: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(amount);

	let budgetTitle = $derived($page.url.searchParams.get("title") ?? "");
	let budgetYear = $derived($page.url.searchParams.get("year") ?? "");
</script>

<div class="flex items-center justify-between">
	<div>
		<h1 class="text-2xl font-bold">Allocated Funds</h1>
		<p class="text-sm text-base-content/60 mt-1">View breakdown of allocated funds</p>
		<p class="text-sm text-base-content/80 mt-1 font-medium">{budgetTitle} — {budgetYear}</p>
	</div>
</div>

<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-6">
	<div class="px-4 pt-4 pb-2">
		<div class="stat bg-info/10 border border-info/20 rounded-box">
			<div class="stat-figure text-info">
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-8"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 0 4.5 6h7.5a.75.75 0 0 0 .75-.75v-.75m0 0v-.75a.75.75 0 0 0-.75-.75H4.5a.75.75 0 0 0-.75.75v.75m0 0v14.25" /></svg>
			</div>
			<div class="stat-title">Total Allocated Funds</div>
			<div class="stat-value text-info">{formatCurrency(0)}</div>
		</div>
	</div>
</div>

<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-4">
	<div class="px-4 pb-4">
		<div class="overflow-x-auto">
			<table class="table table-sm">
				<thead>
					<tr>
						<th>Budget Code</th>
						<th>Office</th>
						<th class="text-right">Amount</th>
					</tr>
				</thead>
				<tbody>
				</tbody>
			</table>
		</div>
	</div>
</div>
