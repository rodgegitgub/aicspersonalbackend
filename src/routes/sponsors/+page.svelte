<script lang="ts">
	import AddSponsorModal from "$lib/modals/AddSponsor.svelte";

	const sponsors = [
		{ name: "DSWD", amount: 400000 },
		{ name: "LGU", amount: 250000 }
	];

	const formatCurrency = (amount: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(amount);

	let showModal = $state(false);
</script>

<div class="flex items-center justify-between">
	<div>
		<h1 class="text-2xl font-bold">Sponsors</h1>
		<p class="text-sm text-base-content/60 mt-1">Manage sponsor entries</p>
	</div>
	<button class="btn btn-outline btn-primary btn-square btn-lg" aria-label="Add Sponsor" onclick={() => showModal = true}>
		<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
	</button>
</div>

<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-6">
	<div class="px-4 pb-4">
		<div class="overflow-x-auto">
			<table class="table table-sm table-zebra">
				<thead>
					<tr>
						<th>Sponsor Name</th>
						<th class="text-right">Amount Donated</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each sponsors as sponsor}
						<tr class="hover">
							<td>{sponsor.name}</td>
							<td class="text-right font-mono">{formatCurrency(sponsor.amount)}</td>
							<td>
								<button class="btn btn-ghost btn-xs">Edit</button>
								<button class="btn btn-ghost btn-xs text-error">Delete</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

<AddSponsorModal open={showModal} onClose={() => showModal = false} />
