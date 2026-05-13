<script lang="ts">
	// ═══════════════════════════════════════════════════════════════
	// Modal: Add Budget Year
	// Type: DaisyUI dialog modal with native showModal()/close()
	// Fields: Title (text), Type (radio: AICS Budget / MAIP Budget), Year (select: 2020-2030)
	// Buttons: Cancel (closes via form method=dialog), Save (placeholder)
	// ═══════════════════════════════════════════════════════════════

	import { enhance } from "$app/forms";

	let dialog: HTMLDialogElement;

	let { open, onClose }: { open: boolean; onClose: () => void } = $props();

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	$effect(() => {
		if (open && dialog) {
			dialog.showModal();
		}
	});
</script>

<dialog class="modal" bind:this={dialog} onclose={onClose}>
	<div class="modal-box">
		<form method="POST" action="?/createBudgetYear" use:enhance={() => {
			return async ({ result, update }) => {
				if (result.type === "success") {
					await update();
					handleClose();
				}
			};
		}}>
			<button type="button" class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" aria-label="Close" onclick={handleClose}>
				<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>

			<h3 class="text-lg font-bold mb-4">Add Budget Year</h3>

			<div class="form-control mb-3">
				<label class="label" for="title-input"><span class="label-text">Title</span></label>
				<input id="title-input" name="title" type="text" class="input input-bordered w-full" required />
			</div>

			<fieldset class="form-control mb-3">
				<legend class="label"><span class="label-text">Type</span></legend>
				<div class="flex gap-4">
					<label class="flex items-center gap-2 cursor-pointer">
						<input type="radio" name="type" value="AICS Budget" class="radio radio-primary" />
						AICS Budget
					</label>
					<label class="flex items-center gap-2 cursor-pointer">
						<input type="radio" name="type" value="MAIP Budget" class="radio radio-primary" />
						MAIP Budget
					</label>
				</div>
			</fieldset>

			<div class="form-control mb-3">
				<label class="label" for="year-select"><span class="label-text">Year</span></label>
				<select id="year-select" name="year" class="select select-bordered w-full" required>
					{#each Array.from({ length: 11 }, (_, i) => 2020 + i) as year}
						<option value={year}>{year}</option>
					{/each}
				</select>
			</div>

			<div class="modal-action">
				<button type="button" class="btn" onclick={handleClose}>Cancel</button>
				<button type="submit" class="btn btn-primary hover:text-white">Save</button>
			</div>
		</form>
	</div>
</dialog>
