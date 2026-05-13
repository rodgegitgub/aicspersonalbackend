<script lang="ts">
	// ═══════════════════════════════════════════════════════════════
	// Modal: Add AICS Budget
	// Type: DaisyUI dialog modal with native showModal()/close()
	// Fields: Code (text), Amount (number), Description (text)
	// Hidden: budgetYearId (_id of selected budget year)
	// Buttons: Cancel (closes dialog), Save (console.logs data)
	// ═══════════════════════════════════════════════════════════════

	let dialog: HTMLDialogElement;

	let { open, onClose, budgetYearId }: { open: boolean; onClose: () => void; budgetYearId: string } = $props();

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	$effect(() => {
		if (open && dialog) {
			dialog.showModal();
		}
	});

	let code = $state("");
	let amount = $state();
	let description = $state("");

	const handleSave = () => {
		const data = { code, amount, description, budgetYearId };
		console.log("Add AICS Budget:", JSON.stringify(data, null, 2));
		handleClose();
	};
</script>

<dialog class="modal" bind:this={dialog} onclose={onClose}>
	<div class="modal-box">
		<button type="button" class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" aria-label="Close" onclick={handleClose}>
			<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M6 18L18 6M6 6l12 12" />
			</svg>
		</button>

		<h3 class="text-lg font-bold mb-4">Add AICS Budget</h3>

		<div class="form-control mb-3">
			<label class="label" for="code-input"><span class="label-text">Code</span></label>
			<input id="code-input" type="text" class="input input-bordered w-full" bind:value={code} />
		</div>

		<div class="form-control mb-3">
			<label class="label" for="amount-input"><span class="label-text">Amount</span></label>
			<input id="amount-input" type="number" class="input input-bordered w-full" bind:value={amount} />
		</div>

		<div class="form-control mb-3">
			<label class="label" for="description-input"><span class="label-text">Description</span></label>
			<input id="description-input" type="text" class="input input-bordered w-full" bind:value={description} />
		</div>

		<div class="modal-action">
			<button type="button" class="btn" onclick={handleClose}>Cancel</button>
			<button type="button" class="btn btn-primary hover:text-white" onclick={handleSave}>Save</button>
		</div>
	</div>
</dialog>
