<script lang="ts">
	// ═══════════════════════════════════════════════════════════════
	// Modal: Add Budget Year
	// Type: DaisyUI dialog modal with native showModal()/close()
	// Fields: Title (text), Type (select: Annual/Supplemental), Year (select: 2020-2030)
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

		<h3 class="text-lg font-bold mb-4">Add Budget Year</h3>

		<div class="form-control mb-3">
			<label class="label" for="title-input"><span class="label-text">Title</span></label>
			<input id="title-input" type="text" class="input input-bordered w-full" />
		</div>

		<div class="form-control mb-3">
			<label class="label" for="type-select"><span class="label-text">Type</span></label>
			<select id="type-select" class="select select-bordered w-full">
				<option value="Annual">Annual</option>
				<option value="Supplemental">Supplemental</option>
			</select>
		</div>

		<div class="form-control mb-3">
			<label class="label" for="year-select"><span class="label-text">Year</span></label>
			<select id="year-select" class="select select-bordered w-full">
				{#each Array.from({ length: 11 }, (_, i) => 2020 + i) as year}
					<option value={year}>{year}</option>
				{/each}
			</select>
		</div>

		<div class="modal-action">
			<form method="dialog">
				<button class="btn">Cancel</button>
			</form>
			<button class="btn btn-primary">Save</button>
		</div>
	</div>
</dialog>
