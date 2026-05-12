<script lang="ts">
	// ═══════════════════════════════════════════════════════════════
	// Modal: Add Sponsor
	// Type: DaisyUI dialog modal with native showModal()/close()
	// Fields: Sponsor Name (text), Amount Donated (number)
	// Buttons: Cancel (closes via form method=dialog), Save (placeholder)
	// ═══════════════════════════════════════════════════════════════

	let dialog: HTMLDialogElement;

	let { open, onClose }: { open: boolean; onClose: () => void } = $props();

	$effect(() => {
		if (open && dialog) {
			dialog.showModal();
		}
	});
</script>

<dialog class="modal" bind:this={dialog} onclose={onClose}>
	<div class="modal-box">
		<form method="dialog">
			<button class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" aria-label="Close">
				<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>
		</form>

		<h3 class="text-lg font-bold mb-4">Add Sponsor</h3>

		<div class="form-control mb-3">
			<label class="label" for="sponsor-name-input"><span class="label-text">Sponsor Name</span></label>
			<input id="sponsor-name-input" type="text" class="input input-bordered w-full" />
		</div>

		<div class="form-control mb-3">
			<label class="label" for="amount-donated-input"><span class="label-text">Amount Donated</span></label>
			<input id="amount-donated-input" type="number" class="input input-bordered w-full" />
		</div>

		<div class="modal-action">
			<form method="dialog">
				<button class="btn">Cancel</button>
			</form>
			<button class="btn btn-primary">Save</button>
		</div>
	</div>
</dialog>
