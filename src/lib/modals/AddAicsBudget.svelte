<script lang="ts">
	import { enhance } from "$app/forms";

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
</script>

<dialog class="modal" bind:this={dialog} onclose={onClose}>
	<div class="modal-box">
		<form method="POST" action="?/createAicsDetail" use:enhance={() => {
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

			<h3 class="text-lg font-bold mb-4">Add AICS Budget</h3>

			<input type="hidden" name="budgetYearId" value={budgetYearId} />

			<div class="form-control mb-3">
				<label class="label" for="code-input"><span class="label-text">Budget Code</span></label>
				<input id="code-input" name="code" type="text" class="input input-bordered w-full" required />
			</div>

			<div class="form-control mb-3">
				<label class="label" for="amount-input"><span class="label-text">Budget Amount</span></label>
				<input id="amount-input" name="amount" type="number" class="input input-bordered w-full" required />
			</div>

			<div class="form-control mb-3">
				<label class="label" for="description-input"><span class="label-text">Budget Description</span></label>
				<input id="description-input" name="description" type="text" class="input input-bordered w-full" required />
			</div>

			<div class="modal-action">
				<button type="button" class="btn" onclick={handleClose}>Cancel</button>
				<button type="submit" class="btn btn-primary hover:text-white">Save</button>
			</div>
		</form>
	</div>
</dialog>