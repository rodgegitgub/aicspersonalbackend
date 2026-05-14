<script lang="ts">
	let dialog: HTMLDialogElement;
	let financialInput: string = $state("");
	let burialInput: string = $state("");
	let medicalInput: string = $state("");

	let { open, onClose, onSave, officeId, budgetId, remainingBalance, office }: { open: boolean; onClose: () => void; onSave: (data: { subsidyType: string; amount: number; officeId: string; budgetId: string }) => void; officeId: string; budgetId: string; remainingBalance: number; office: { financial?: boolean; burial?: boolean; medical?: boolean } } = $props();

	let financial = $derived(Number(financialInput) || 0);
	let burial = $derived(Number(burialInput) || 0);
	let medical = $derived(Number(medicalInput) || 0);
	let total = $derived(financial + burial + medical);
	let exceedsBalance = $derived(total > remainingBalance);
	let hasAny = $derived(financial > 0 || burial > 0 || medical > 0);

	const formatCurrency = (n: number) =>
		new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 }).format(n);

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	$effect(() => {
		if (open && dialog) {
			financialInput = "";
			burialInput = "";
			medicalInput = "";
			dialog.showModal();
		}
	});

	function handleSave() {
		const entries = [];
		if (financial > 0) entries.push({ subsidyType: "Financial", amount: financial, officeId, budgetId });
		if (burial > 0) entries.push({ subsidyType: "Burial", amount: burial, officeId, budgetId });
		if (medical > 0) entries.push({ subsidyType: "Medical", amount: medical, officeId, budgetId });
		for (const entry of entries) {
			onSave(entry);
		}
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
					Total exceeds remaining balance of {formatCurrency(remainingBalance)}.
				</div>
			{/if}

			<div class="flex flex-col gap-4">
				{#if office?.financial}
				<div class="form-control">
					<label class="label" for="financial-input">
						<span class="label-text font-medium">Financial</span>
					</label>
					<div class="join w-full">
						<span class="join-item btn btn-outline border-2 border-r-0 !rounded-r-none px-4 text-base font-semibold text-base-content/60 pointer-events-none">₱</span>
						<input id="financial-input" type="number" class="input input-bordered w-full join-item !rounded-l-none" placeholder="0.00" bind:value={financialInput} />
					</div>
				</div>
				{/if}

				{#if office?.burial}
				<div class="form-control">
					<label class="label" for="burial-input">
						<span class="label-text font-medium">Burial</span>
					</label>
					<div class="join w-full">
						<span class="join-item btn btn-outline border-2 border-r-0 !rounded-r-none px-4 text-base font-semibold text-base-content/60 pointer-events-none">₱</span>
						<input id="burial-input" type="number" class="input input-bordered w-full join-item !rounded-l-none" placeholder="0.00" bind:value={burialInput} />
					</div>
				</div>
				{/if}

				{#if office?.medical}
				<div class="form-control">
					<label class="label" for="medical-input">
						<span class="label-text font-medium">Medical</span>
					</label>
					<div class="join w-full">
						<span class="join-item btn btn-outline border-2 border-r-0 !rounded-r-none px-4 text-base font-semibold text-base-content/60 pointer-events-none">₱</span>
						<input id="medical-input" type="number" class="input input-bordered w-full join-item !rounded-l-none" placeholder="0.00" bind:value={medicalInput} />
					</div>
				</div>
				{/if}
			</div>

			<div class="text-sm text-base-content/60 mt-4 text-right">Total: <span class="font-semibold font-mono">{formatCurrency(total)}</span></div>
		</div>

		<div class="border-t border-base-200 px-6 py-4 flex justify-end gap-2">
			<button type="button" class="btn btn-outline btn-primary" onclick={handleClose}>Cancel</button>
			<button type="button" class="btn btn-primary" onclick={handleSave} disabled={!hasAny || exceedsBalance}>Save</button>
		</div>
	</div>
</dialog>
