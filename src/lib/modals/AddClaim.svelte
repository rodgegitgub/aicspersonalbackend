<script lang="ts">
	let dialog: HTMLDialogElement;

	let { open, onClose, budgetYear, office, subsidyType }: { open: boolean; onClose: () => void; budgetYear?: { title?: string; year?: number } | null; office?: { name?: string } | null; subsidyType?: string } = $props();

	let dateApplied = $state("");
	let patientName = $state("");
	let claimantName = $state("");
	let amountRequested = $state("");
	let claimDate = $state("");
	let amountDisbursed = $state("");
	let voucherNo = $state("");

	const formatMoney = (val: string) => {
		const num = val.replace(/[^\d]/g, "");
		if (!num) return "";
		return Number(num).toLocaleString("en-US");
	};

	let formattedAmountRequested = $derived(formatMoney(amountRequested));
	let formattedAmountDisbursed = $derived(formatMoney(amountDisbursed));

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	$effect(() => {
		if (open && dialog) {
			dateApplied = "";
			patientName = "";
			claimantName = "";
			amountRequested = "";
			claimDate = "";
			amountDisbursed = "";
			voucherNo = "";
			dialog.showModal();
		}
	});

	function handleSave() {
		console.log({
			"Budget Year and Title": budgetYear ? `${budgetYear.title} ${budgetYear.year}` : "—",
			"Office": office?.name || "—",
			"Subsidy Type": subsidyType || "—",
			"Date Applied": dateApplied,
			"Name of Patient": patientName,
			"Name of Claimant": claimantName,
			"Amount Requested": Number(amountRequested.replace(/[^\d]/g, "")) || 0,
			"Claim Date": claimDate,
			"Amount Disbursed": Number(amountDisbursed.replace(/[^\d]/g, "")) || 0,
			"Voucher #": voucherNo
		});
		handleClose();
	}
</script>

<dialog class="modal" bind:this={dialog} onclose={onClose}>
	<div class="modal-box max-w-xl p-0 overflow-hidden">
		<div class="bg-primary px-6 py-4 flex items-center justify-between">
			<div class="flex items-center gap-3">
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6 text-primary-content"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>
				<h3 class="text-lg font-bold text-primary-content">New Claim</h3>
			</div>
			<form method="dialog">
				<button type="submit" class="btn btn-sm btn-circle btn-ghost text-primary-content/70 hover:text-primary-content" aria-label="Close" onclick={handleClose}>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 18L18 6M6 6l12 12" /></svg>
				</button>
			</form>
		</div>

		<div class="px-6 py-4 max-h-[70vh] overflow-y-auto">
			<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
				<div class="form-control sm:col-span-2">
					<label class="label" for="date-applied"><span class="label-text font-medium">Date Applied</span></label>
					<input id="date-applied" type="date" class="input input-bordered w-full" bind:value={dateApplied} />
				</div>

				<div class="form-control">
					<label class="label" for="patient-name"><span class="label-text font-medium">Name of Patient</span></label>
					<input id="patient-name" type="text" class="input input-bordered w-full" placeholder="Search or type name" bind:value={patientName} list="patient-list" />
					<datalist id="patient-list">
						<option value="Juan Dela Cruz" />
						<option value="Maria Santos" />
						<option value="Pedro Reyes" />
					</datalist>
				</div>

				<div class="form-control">
					<label class="label" for="claimant-name"><span class="label-text font-medium">Name of Claimant</span></label>
					<input id="claimant-name" type="text" class="input input-bordered w-full" placeholder="Search or type name" bind:value={claimantName} list="claimant-list" />
					<datalist id="claimant-list">
						<option value="Juan Dela Cruz" />
						<option value="Maria Santos" />
						<option value="Pedro Reyes" />
					</datalist>
				</div>

				<div class="form-control sm:col-span-2">
					<label class="label"><span class="label-text font-medium">Address</span></label>
					<div class="text-sm text-base-content/60 py-2 px-3 bg-base-200 rounded-box">—</div>
				</div>

				<div class="form-control sm:col-span-2">
					<label class="label" for="amount-requested"><span class="label-text font-medium">Amount Requested</span></label>
					<div class="join w-full">
						<span class="join-item btn btn-outline border-2 border-r-0 !rounded-r-none px-4 text-base font-semibold text-base-content/60 pointer-events-none">₱</span>
						<input id="amount-requested" type="text" class="input input-bordered w-full join-item !rounded-l-none" placeholder="0.00" bind:value={amountRequested} oninput={() => {}} />
					</div>
					<div class="text-xs text-base-content/40 mt-1 text-right">{formattedAmountRequested ? `₱${formattedAmountRequested}.00` : '—'}</div>
				</div>
			</div>

			<div class="divider my-4 font-semibold text-base-content/60">Claim Information</div>

			<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
				<div class="form-control">
					<label class="label" for="claim-date"><span class="label-text font-medium">Claim Date</span></label>
					<input id="claim-date" type="date" class="input input-bordered w-full" bind:value={claimDate} />
				</div>

				<div class="form-control">
					<label class="label" for="amount-disbursed"><span class="label-text font-medium">Amount Disbursed</span></label>
					<div class="join w-full">
						<span class="join-item btn btn-outline border-2 border-r-0 !rounded-r-none px-4 text-base font-semibold text-base-content/60 pointer-events-none">₱</span>
						<input id="amount-disbursed" type="text" class="input input-bordered w-full join-item !rounded-l-none" placeholder="0.00" bind:value={amountDisbursed} />
					</div>
					<div class="text-xs text-base-content/40 mt-1 text-right">{formattedAmountDisbursed ? `₱${formattedAmountDisbursed}.00` : '—'}</div>
				</div>

				<div class="form-control sm:col-span-2">
					<label class="label" for="voucher-no"><span class="label-text font-medium">Voucher #</span></label>
					<input id="voucher-no" type="text" class="input input-bordered w-full" placeholder="0000-00-00000" maxlength={12} bind:value={voucherNo} />
					<div class="text-xs text-base-content/40 mt-1">Format: 0000-00-00000</div>
				</div>
			</div>
		</div>

		<div class="border-t border-base-200 px-6 py-4 flex justify-end gap-2">
			<button type="button" class="btn btn-outline btn-primary" onclick={handleClose}>Cancel</button>
			<button type="button" class="btn btn-primary" onclick={handleSave}>Save</button>
		</div>
	</div>
</dialog>
