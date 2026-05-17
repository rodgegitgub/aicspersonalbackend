<script lang="ts">
	let dialog: HTMLDialogElement;

	interface Dependent {
		_id?: string;
		depend_lastname: string;
		depend_firstname: string;
		depend_middlename?: string;
		depend_ext?: string;
	}

	interface Constituent {
		_id: string;
		hoh_lastname: string;
		hoh_firstname: string;
		hoh_middlename?: string;
		hoh_suffix?: string;
		hoh_sitio?: string;
		hoh_purok?: string;
		hoh_street?: string;
		hoh_barangay_id?: { _id: string; name: string };
		hoh_dependents?: Dependent[];
		hoh_deceased?: boolean;
	}

	let { open, onClose, onSave, budgetYear, office, subsidyType, subsidies, constituents, claimedPatientIds = [] }: { open: boolean; onClose: () => void; onSave?: (claim: any) => void; budgetYear?: { title?: string; year?: number } | null; office?: { name?: string } | null; subsidyType?: string; subsidies?: { _id: string }[]; constituents?: Constituent[]; claimedPatientIds?: string[] } = $props();

	let dateApplied = $state("");
	let patientName = $state("");
	let claimantName = $state("");
	let amountRequested = $state("");
	let claimDate = $state("");
	let amountDisbursed = $state("");
	let voucherNo = $state("");
	let patientIsClaimant = $state(false);

	function buildEntries(list: Constituent[]) {
		const entries: { name: string; id: string; householdId: string }[] = [];
		for (const c of list) {
			const ho = [c.hoh_firstname, c.hoh_middlename, c.hoh_lastname, c.hoh_suffix].filter(Boolean).join(" ");
			if (ho) entries.push({ name: ho, id: c._id, householdId: c._id });
			if (c.hoh_dependents) {
				for (const d of c.hoh_dependents) {
					const dn = [d.depend_firstname, d.depend_middlename, d.depend_lastname, d.depend_ext].filter(Boolean).join(" ");
					if (dn) entries.push({ name: dn, id: (d as any)._id || c._id, householdId: c._id });
				}
			}
		}
		return entries;
	}

	let allEntries = $derived(buildEntries(constituents || []));

	let isBurial = $derived(subsidyType?.toLowerCase() === "burial");

	let claimedSet = $derived(new Set(claimedPatientIds));

	let patientEntries = $derived(
		isBurial
			? (constituents || [])
				.filter(c => c.hoh_deceased && !claimedSet.has(c._id))
				.map(c => ({
					name: [c.hoh_firstname, c.hoh_middlename, c.hoh_lastname, c.hoh_suffix].filter(Boolean).join(" "),
					id: c._id,
					householdId: c._id
				}))
				.filter(e => e.name)
			: allEntries
	);

	let patientOptions = $derived([...new Set(patientEntries.map(e => e.name))].sort());
	let selectedEntry = $derived(
		patientName ? patientEntries.find(e => e.name === patientName) : undefined
	);
	let selectedHouseholdId = $derived(selectedEntry?.householdId);

	let claimantEntries = $derived(allEntries.filter(e =>
		e.id !== e.householdId || !(constituents || []).find(c => c._id === e.householdId)?.hoh_deceased
	));

	let claimantFallback = $derived(claimantEntries.map(e => e.name).sort());
	let claimantOptions = $derived(
		selectedHouseholdId
			? claimantEntries.filter(e => e.householdId === selectedHouseholdId).map(e => e.name).sort()
			: claimantFallback
	);

	let patientId = $derived(selectedEntry?.id || "");
	let claimantEntry = $derived(
		claimantName ? allEntries.find(e => e.name === claimantName) : undefined
	);
	let claimantId = $derived(claimantEntry?.id || "");

	let selectedConstituent = $derived(
		selectedHouseholdId ? (constituents || []).find(c => c._id === selectedHouseholdId) : undefined
	);

	let constituentAddress = $derived(
		selectedConstituent
			? [selectedConstituent.hoh_barangay_id?.name, selectedConstituent.hoh_sitio, selectedConstituent.hoh_purok, selectedConstituent.hoh_street].filter(Boolean).join(", ")
			: "—"
	);

	let step = $state(1);
	let prevPatientName = $state("");

	function nextStep() { step = 2; }
	function prevStep() { step = 1; }

	const today = () => {
		const d = new Date();
		return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
	};

	$effect(() => {
		if (isBurial && patientName !== prevPatientName && patientName) {
			patientIsClaimant = false;
			claimantName = "";
		} else if (patientIsClaimant) {
			claimantName = patientName;
		} else if (patientName !== prevPatientName) {
			claimantName = "";
		}
		prevPatientName = patientName;
	});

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
			step = 1;
			const now = today();
			dateApplied = now;
			patientName = "";
			claimantName = "";
			amountRequested = "";
			claimDate = now;
			amountDisbursed = "";
			voucherNo = "";
			patientIsClaimant = false;
			dialog.showModal();
		}
	});

	function handleSave() {
		const claim = {
			officeID: office?._id || null,
			budgetID: budgetYear?._id || null,
			subsidyID: subsidies?.[0]?._id || null,
			dateApplied,
			patientID: patientId || null,
			claimantID: claimantId || null,
			amountRequested: Number(amountRequested.replace(/[^\d]/g, "")) || 0,
			amountDisbursed: Number(amountDisbursed.replace(/[^\d]/g, "")) || 0,
			claimDate,
			voucherNumber: voucherNo
		};
		console.log("New Claim:", JSON.stringify(claim, null, 2));
		onSave?.(claim);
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
			<div class="flex items-center gap-3 mb-4">
				<div class="flex items-center gap-1.5">
					<div class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold {step === 1 ? 'bg-primary text-primary-content' : 'bg-base-300 text-base-content/40'}">1</div>
					<span class="text-xs font-medium {step === 1 ? 'text-primary' : 'text-base-content/40'}">Patient</span>
				</div>
				<div class="h-px flex-1 bg-base-300"></div>
				<div class="flex items-center gap-1.5">
					<div class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold {step === 2 ? 'bg-primary text-primary-content' : 'bg-base-300 text-base-content/40'}">2</div>
					<span class="text-xs font-medium {step === 2 ? 'text-primary' : 'text-base-content/40'}">Claim Details</span>
				</div>
			</div>

			{#if step === 1}
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<div class="form-control">
						<label class="label" for="patient-name">
							<span class="label-text font-medium flex items-center gap-2">
								Name of Patient
								{#if isBurial}
									<span class="badge badge-warning badge-xs">Deceased only</span>
								{/if}
							</span>
						</label>
						<input id="patient-name" type="text" class="input input-bordered w-full" placeholder="Search or type name" bind:value={patientName} list="patient-list" autocomplete="off" />
						<datalist id="patient-list">
							{#each patientOptions as name}
								<option value={name} />
							{/each}
						</datalist>
					</div>

					<div class="form-control">
						<label class="label" for="claimant-name"><span class="label-text font-medium">Name of Claimant</span></label>
						<input id="claimant-name" type="text" class="input input-bordered w-full" placeholder="Search or type name" bind:value={claimantName} list="claimant-list" autocomplete="off" disabled={!selectedEntry} />
						<datalist id="claimant-list">
							{#each claimantOptions as name}
								<option value={name} />
							{/each}
						</datalist>
						<label class="label cursor-pointer justify-start gap-2 mt-1">
							<input type="checkbox" class="checkbox checkbox-primary checkbox-sm" bind:checked={patientIsClaimant} />
							<span class="label-text text-xs">Patient is claimant</span>
						</label>
					</div>

					<div class="form-control sm:col-span-2">
						<label class="label"><span class="label-text font-medium">Address</span></label>
						<div class="text-sm text-base-content/60 py-2 px-3 bg-base-200 rounded-box">{constituentAddress}</div>
					</div>
				</div>
			{:else}
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<div class="form-control sm:col-span-2">
						<label class="label" for="date-applied"><span class="label-text font-medium">Date Applied</span></label>
						<input id="date-applied" type="date" class="input input-bordered w-full" bind:value={dateApplied} />
					</div>

					<div class="form-control sm:col-span-2">
						<label class="label" for="amount-requested"><span class="label-text font-medium">Amount Requested</span></label>
						<div class="join w-full">
							<span class="join-item btn btn-outline border-2 border-r-0 !rounded-r-none px-4 text-base font-semibold text-base-content/60 pointer-events-none">₱</span>
							<input id="amount-requested" type="text" class="input input-bordered w-full join-item !rounded-l-none" placeholder="0.00" bind:value={amountRequested} oninput={() => {}} />
						</div>
						<div class="text-xs text-base-content/40 mt-1 text-right">{formattedAmountRequested ? `₱${formattedAmountRequested}.00` : '—'}</div>
					</div>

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
			{/if}
		</div>

		<div class="border-t border-base-200 px-6 py-4 flex justify-end gap-2">
			{#if step === 1}
				<button type="button" class="btn btn-outline btn-primary" onclick={handleClose}>Cancel</button>
				<button type="button" class="btn btn-primary" onclick={nextStep}>Next</button>
			{:else}
				<button type="button" class="btn btn-outline btn-primary" onclick={prevStep}>Back</button>
				<button type="button" class="btn btn-primary" onclick={handleSave}>Save</button>
			{/if}
		</div>
	</div>
</dialog>
