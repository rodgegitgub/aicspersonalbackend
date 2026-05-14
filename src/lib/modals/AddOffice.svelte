<script lang="ts">
	import { enhance } from "$app/forms";

	let dialog: HTMLDialogElement;

	let { open, onClose }: { open: boolean; onClose: () => void } = $props();

	let financial = $state(false);
	let burial = $state(false);
	let medical = $state(false);

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	$effect(() => {
		if (open && dialog) {
			financial = false;
			burial = false;
			medical = false;
			dialog.showModal();
		}
	});
</script>

<dialog class="modal" bind:this={dialog} onclose={onClose}>
	<div class="modal-box">
		<form method="POST" action="?/createOffice" use:enhance={() => {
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

			<h3 class="text-lg font-bold mb-4">Add Office</h3>

			<div class="form-control mb-3">
				<label class="label" for="name-input"><span class="label-text">Office</span></label>
				<input id="name-input" name="name" type="text" class="input input-bordered w-full" required />
			</div>

			<div class="mb-4">
				<span class="label-text font-medium mb-2 block">Subsidy Types</span>
				<div class="flex flex-col gap-2">
					<label class="flex items-center gap-3 cursor-pointer">
						<input type="checkbox" name="financial" value="true" class="checkbox checkbox-primary" bind:checked={financial} />
						<input type="hidden" name="financial" value="false" />
						<span class="text-sm">Financial</span>
					</label>
					<label class="flex items-center gap-3 cursor-pointer">
						<input type="checkbox" name="burial" value="true" class="checkbox checkbox-info" bind:checked={burial} />
						<input type="hidden" name="burial" value="false" />
						<span class="text-sm">Burial</span>
					</label>
					<label class="flex items-center gap-3 cursor-pointer">
						<input type="checkbox" name="medical" value="true" class="checkbox checkbox-success" bind:checked={medical} />
						<input type="hidden" name="medical" value="false" />
						<span class="text-sm">Medical</span>
					</label>
				</div>
			</div>

			<div class="modal-action">
				<button type="button" class="btn" onclick={handleClose}>Cancel</button>
				<button type="submit" class="btn btn-primary hover:text-white">Save</button>
			</div>
		</form>
	</div>
</dialog>
