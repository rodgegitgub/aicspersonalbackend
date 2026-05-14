<script lang="ts">
	import { enhance } from "$app/forms";

	let dialog: HTMLDialogElement;
	let amountInput: string = $state("");

	let { open, onClose, budgetId, offices, remainingBalance }: { open: boolean; onClose: () => void; budgetId: string; offices: Array<{ _id: string; name: string }>; remainingBalance: number | null } = $props();

	let exhausted = $derived(remainingBalance !== null && remainingBalance <= 0);
	let exceeded = $derived(remainingBalance !== null && Number(amountInput) > remainingBalance);

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	$effect(() => {
		if (open && dialog) {
			amountInput = "";
			dialog.showModal();
		}
	});
</script>

<dialog class="modal" bind:this={dialog} onclose={onClose}>
	<div class="modal-box">
		<form method="POST" action="?/allocateFunds" use:enhance={() => {
			return async ({ formData, result, update }) => {
				console.log("Allocate submit data:", Object.fromEntries(formData));
				console.log("Allocate result:", result);
				if (result.type === "success") {
					console.log("Allocate saved successfully:", result.data?.entry);
					await update();
					handleClose();
				} else if (result.type === "error") {
					console.error("Allocate save failed:", result.error);
				}
			};
		}}>
			<button type="button" class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" aria-label="Close" onclick={handleClose}>
				<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>

			<h3 class="text-lg font-bold mb-4">Allocate Funds</h3>

			{#if exhausted}
				<div class="alert alert-warning mb-4 text-sm">This budget entry has been fully allocated (balance is 0).</div>
			{/if}

			{#if exceeded}
				<div class="alert alert-error mb-4 text-sm">Amount exceeds remaining balance of {new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(remainingBalance ?? 0)}.</div>
			{/if}

			<input type="hidden" name="budget_id" value={budgetId} />

			<div class="form-control mb-3">
				<label class="label" for="office-select"><span class="label-text">Office</span></label>
				<select id="office-select" name="office_id" class="select select-bordered w-full" required>
					<option value="">Select Office</option>
					{#each offices as office}
						<option value={office._id}>{office.name}</option>
					{/each}
				</select>
			</div>

			<div class="form-control mb-3">
				<label class="label" for="amount-input"><span class="label-text">Amount</span></label>
				<input id="amount-input" name="amount" type="number" class="input input-bordered w-full" required bind:value={amountInput} />
			</div>

			<div class="form-control mb-3">
				<label class="label" for="description-input"><span class="label-text">Description</span></label>
				<textarea id="description-input" name="description" class="textarea textarea-bordered w-full" rows="3" required></textarea>
			</div>

			<div class="modal-action">
				<button type="button" class="btn" onclick={handleClose}>Cancel</button>
				<button type="submit" class="btn btn-primary hover:text-white" disabled={exhausted || exceeded}>Save</button>
			</div>
		</form>
	</div>
</dialog>
