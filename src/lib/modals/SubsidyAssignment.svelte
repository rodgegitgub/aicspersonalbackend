<script lang="ts">
	let dialog: HTMLDialogElement;
	let subsidyType: string = $state("");
	let amountInput: string = $state("");

	let { open, onClose, onSave, officeId, budgetId, remainingBalance }: { open: boolean; onClose: () => void; onSave: (data: { subsidyType: string; amount: number; officeId: string; budgetId: string }) => void; officeId: string; budgetId: string; remainingBalance: number } = $props();

	let amount = $derived(Number(amountInput) || 0);
	let exceedsBalance = $derived(amount > remainingBalance);

	const formatCurrency = (n: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(n);

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	$effect(() => {
		if (open && dialog) {
			subsidyType = "";
			amountInput = "";
			dialog.showModal();
		}
	});

	function handleSave() {
		const data = {
			subsidyType,
			amount: Number(amountInput) || 0,
			officeId,
			budgetId
		};
		console.log("Subsidy Assignment data:", data);
		onSave(data);
		handleClose();
	}
</script>

<dialog class="modal" bind:this={dialog} onclose={onClose}>
	<div class="modal-box p-0 overflow-hidden">
		<div class="bg-primary px-6 py-4 flex items-center justify-between">
			<div class="flex items-center gap-3">
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6 text-primary-content"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
				<h3 class="text-lg font-bold text-primary-content">Subsidy Assignment</h3>
			</div>
			<form method="dialog">
				<button type="submit" class="btn btn-sm btn-circle btn-ghost text-primary-content/70 hover:text-primary-content" aria-label="Close" onclick={handleClose}>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 18L18 6M6 6l12 12" /></svg>
				</button>
			</form>
		</div>

		<div class="px-6 py-4">
			<input type="hidden" value={officeId} />
			<input type="hidden" value={budgetId} />

			<div class="text-sm text-base-content/60 mb-4">Remaining Balance: <span class="font-semibold font-mono">{formatCurrency(remainingBalance)}</span></div>

			{#if exceedsBalance}
				<div class="alert alert-error mb-4 text-sm">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
					Amount exceeds remaining balance of {formatCurrency(remainingBalance)}.
				</div>
			{/if}

			<div class="form-control mb-4">
				<label class="label" for="subsidy-select">
					<span class="label-text font-medium">
						<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4 inline -mt-0.5 mr-1 text-primary"><path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3Z" /><path stroke-linecap="round" stroke-linejoin="round" d="M6 6h.008v.008H6V6Z" /></svg>
						Office Subsidy
					</span>
				</label>
				<select id="subsidy-select" class="select select-bordered w-full" required bind:value={subsidyType}>
					<option value="">Select Subsidy</option>
					<option value="Financial">Financial</option>
					<option value="Burial">Burial</option>
					<option value="Medical">Medical</option>
				</select>
			</div>

			<div class="form-control mb-4">
				<label class="label" for="amount-input">
					<span class="label-text font-medium">
						<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4 inline -mt-0.5 mr-1 text-primary"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
						Amount
					</span>
				</label>
				<div class="join w-full">
					<span class="join-item btn btn-outline border-2 border-r-0 !rounded-r-none px-4 text-base font-semibold text-base-content/60 pointer-events-none">₱</span>
					<input id="amount-input" type="number" class="input input-bordered w-full join-item !rounded-l-none" placeholder="0.00" required bind:value={amountInput} />
				</div>
			</div>
		</div>

		<div class="border-t border-base-200 px-6 py-4 flex justify-end gap-2">
			<button type="button" class="btn btn-outline btn-primary" onclick={handleClose}>Cancel</button>
			<button type="button" class="btn btn-primary" onclick={handleSave} disabled={!subsidyType || !amountInput || exceedsBalance}>Save</button>
		</div>
	</div>
</dialog>
