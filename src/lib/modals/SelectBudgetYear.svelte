<script lang="ts">
	import { goto } from "$app/navigation";
	import AddBudgetYearModal from "$lib/modals/AddBudgetYear.svelte";

	let { open = $bindable(false), budgetYears = [], onSelect, onRefresh }: { open: boolean; budgetYears: any[]; onSelect: (year: any) => void; onRefresh?: () => void } = $props();

	let dialog = $state<HTMLDialogElement>();
	let showAddBudget = $state(false);

	$effect(() => {
		if (open && dialog) {
			dialog.showModal();
		}
	});

	function close() {
		open = false;
		dialog?.close();
	}

	function select(year: any) {
		onSelect(year);
		close();
	}

	function onAddBudgetClose() {
		showAddBudget = false;
		onRefresh?.();
	}

	let aicsYears = $derived(budgetYears.filter((y: { type: string }) => y.type === "AICS Budget"));
	let maipYears = $derived(budgetYears.filter((y: { type: string }) => y.type === "MAIP Budget"));
</script>

<dialog bind:this={dialog} class="modal">
	<div class="modal-box max-w-2xl rounded-xl">
		<h3 class="text-xl font-bold mb-6">Select Budget Year</h3>

		<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
			<div>
				<h4 class="text-lg font-semibold text-primary mb-3">AICS</h4>
				<div class="divider my-0 mb-3"></div>
				<div class="flex flex-col gap-3">
					{#each aicsYears as year}
						<button class="card card-sm bg-base-200 border border-base-300 hover:border-primary hover:bg-primary/5 transition-all text-left" onclick={() => select(year)}>
							<div class="card-body">
								<div class="font-semibold">{year.title}</div>
								<div class="text-sm text-base-content/60">Year {year.year}</div>
							</div>
						</button>
					{/each}
					{#if aicsYears.length === 0}
						<p class="text-sm text-base-content/40 italic">No AICS budget years available</p>
					{/if}
				</div>
			</div>

			<div>
				<h4 class="text-lg font-semibold text-secondary mb-3">MAIP</h4>
				<div class="divider my-0 mb-3"></div>
				<div class="flex flex-col gap-3">
					{#each maipYears as year}
						<button class="card card-sm bg-base-200 border border-base-300 hover:border-secondary hover:bg-secondary/5 transition-all text-left" onclick={() => select(year)}>
							<div class="card-body">
								<div class="font-semibold">{year.title}</div>
								<div class="text-sm text-base-content/60">Year {year.year}</div>
							</div>
						</button>
					{/each}
					{#if maipYears.length === 0}
						<p class="text-sm text-base-content/40 italic">No MAIP budget years available</p>
					{/if}
				</div>
			</div>
		</div>
		<div class="mt-6 text-center">
			<button class="btn btn-outline btn-primary btn-sm" onclick={() => showAddBudget = true}>+ Add Budget Year</button>
		</div>
	</div>
</dialog>

<AddBudgetYearModal open={showAddBudget} onClose={onAddBudgetClose} />
