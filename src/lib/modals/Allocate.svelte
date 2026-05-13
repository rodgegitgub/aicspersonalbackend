<script lang="ts">
	let dialog: HTMLDialogElement;

	let { open, onClose, budgetId, offices }: { open: boolean; onClose: () => void; budgetId: string; offices: Array<{ _id: string; name: string }> } = $props();

	let officeId = $state("");
	let amount = $state("");

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	const handleSave = () => {
		console.log({ budget_id: budgetId, office_id: officeId, amount: parseFloat(amount) || 0 });
	};

	$effect(() => {
		if (open && dialog) {
			dialog.showModal();
		}
	});
</script>

<dialog class="modal" bind:this={dialog} onclose={onClose}>
	<div class="modal-box">
		<form method="dialog">
			<button type="button" class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" aria-label="Close" onclick={handleClose}>
				<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>
		</form>

		<h3 class="text-lg font-bold mb-4">Allocate Funds</h3>

		<input type="hidden" value={budgetId} />

		<div class="form-control mb-3">
			<label class="label" for="office-select"><span class="label-text">Office</span></label>
			<select id="office-select" class="select select-bordered w-full" bind:value={officeId}>
				<option value="">Select Office</option>
				{#each offices as office}
					<option value={office._id}>{office.name}</option>
				{/each}
			</select>
		</div>

		<div class="form-control mb-3">
			<label class="label" for="amount-input"><span class="label-text">Amount</span></label>
			<input id="amount-input" type="number" class="input input-bordered w-full" bind:value={amount} />
		</div>

		<div class="modal-action">
			<button type="button" class="btn" onclick={handleClose}>Cancel</button>
			<button type="button" class="btn btn-primary hover:text-white" onclick={handleSave}>Save</button>
		</div>
	</div>
</dialog>