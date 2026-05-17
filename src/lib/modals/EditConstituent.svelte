<script lang="ts">
	import { invalidateAll } from "$app/navigation";
	import { currentUser } from "$lib/stores/auth";

	let dialog: HTMLDialogElement;
	let user = $state<Record<string, unknown> | null>(null);
	currentUser.subscribe((u) => { user = u; });

	let { open, onClose, constituent, barangays }: { open: boolean; onClose: () => void; constituent: any; barangays: Array<{ _id: string; name: string }> } = $props();

	let saving = $state(false);
	let error = $state("");

	let lastname = $state("");
	let firstname = $state("");
	let middlename = $state("");
	let suffix = $state("");
	let gender = $state("Male");
	let birthdate = $state("");
	let barangay_id = $state("");
	let sitio = $state("");
	let purok = $state("");
	let street = $state("");
	let pwd = $state(false);
	let deceased = $state(false);
	let dateofdeath = $state("");

	function toDateInput(d: any) {
		if (!d) return "";
		const date = new Date(d);
		if (isNaN(date.getTime())) return "";
		return date.toISOString().split("T")[0];
	}

	function fillForm(c: any) {
		if (!c) return;
		lastname = c.hoh_lastname || "";
		firstname = c.hoh_firstname || "";
		middlename = c.hoh_middlename || "";
		suffix = c.hoh_suffix || "";
		gender = c.hoh_gender || "Male";
		birthdate = toDateInput(c.hoh_birthdate);
		barangay_id = typeof c.hoh_barangay_id === "object" && c.hoh_barangay_id ? c.hoh_barangay_id._id : (c.hoh_barangay_id || "");
		sitio = c.hoh_sitio || "";
		purok = c.hoh_purok || "";
		street = c.hoh_street || "";
		pwd = c.hoh_pwd || false;
		deceased = c.hoh_deceased || false;
		dateofdeath = toDateInput(c.hoh_dateofdeath);
	}

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	$effect(() => {
		if (open && dialog) {
			error = "";
			fillForm(constituent);
			dialog.showModal();
		}
	});

	async function handleSubmit(e: Event) {
		e.preventDefault();
		if (!lastname.trim() || !firstname.trim() || !birthdate || !barangay_id) {
			error = "Last name, first name, birthdate, and barangay are required.";
			return;
		}
		saving = true;
		error = "";
		try {
			const payload = {
				hoh_lastname: lastname.trim(),
				hoh_firstname: firstname.trim(),
				hoh_middlename: middlename.trim(),
				hoh_suffix: suffix.trim(),
				hoh_gender: gender,
				hoh_birthdate: new Date(birthdate).toISOString(),
				hoh_barangay_id: barangay_id,
				hoh_sitio: sitio.trim(),
				hoh_purok: purok.trim(),
				hoh_street: street.trim(),
				hoh_pwd: pwd,
				hoh_deceased: deceased,
				hoh_dateofdeath: deceased && dateofdeath ? new Date(dateofdeath).toISOString() : null
			};
			const res = await fetch(`http://localhost:2036/aics-sys/api/constituents-data/${constituent._id}`, {
				method: "PUT",
				headers: { "Content-Type": "application/json", "x-user-id": user?._id as string || "", "x-user-name": user?.name as string || "" },
				body: JSON.stringify(payload)
			});
			const result = await res.json();
			if (!res.ok) throw new Error(result.error || "Failed to update");
			await invalidateAll();
			handleClose();
		} catch (err: any) {
			error = err.message || "An error occurred";
		} finally {
			saving = false;
		}
	}
</script>

<dialog class="modal" bind:this={dialog} onclose={onClose}>
	<div class="modal-box max-w-2xl">
		<button type="button" class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" aria-label="Close" onclick={handleClose}>
			<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 18L18 6M6 6l12 12" /></svg>
		</button>

		<h3 class="text-lg font-bold mb-1">Edit Constituent</h3>
		<p class="text-sm text-base-content/60 mb-4">{constituent?.hoh_lastname}, {constituent?.hoh_firstname}</p>

		{#if error}
			<div class="alert alert-error mb-4 py-2 text-sm">{error}</div>
		{/if}

		<form onsubmit={handleSubmit}>
			<div class="divider text-sm font-medium text-base-content/60">Household Head Information</div>

			<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
				<div class="form-control">
					<label class="label"><span class="label-text">Last Name <span class="text-error">*</span></span></label>
					<input type="text" class="input input-bordered input-sm" bind:value={lastname} required />
				</div>
				<div class="form-control">
					<label class="label"><span class="label-text">First Name <span class="text-error">*</span></span></label>
					<input type="text" class="input input-bordered input-sm" bind:value={firstname} required />
				</div>
				<div class="form-control">
					<label class="label"><span class="label-text">Middle Name</span></label>
					<input type="text" class="input input-bordered input-sm" bind:value={middlename} />
				</div>
				<div class="form-control">
					<label class="label"><span class="label-text">Suffix</span></label>
					<select class="select select-bordered select-sm" bind:value={suffix}>
						<option value="">None</option>
						<option value="Jr.">Jr.</option>
						<option value="Sr.">Sr.</option>
						<option value="II">II</option>
						<option value="III">III</option>
					</select>
				</div>
				<div class="form-control">
					<label class="label"><span class="label-text">Gender <span class="text-error">*</span></span></label>
					<select class="select select-bordered select-sm" bind:value={gender}>
						<option value="Male">Male</option>
						<option value="Female">Female</option>
					</select>
				</div>
				<div class="form-control">
					<label class="label"><span class="label-text">Birthdate <span class="text-error">*</span></span></label>
					<input type="date" class="input input-bordered input-sm" bind:value={birthdate} required />
				</div>
			</div>

			<div class="divider text-sm font-medium text-base-content/60 mt-4">Address</div>

			<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
				<div class="form-control">
					<label class="label"><span class="label-text">Barangay <span class="text-error">*</span></span></label>
					<select class="select select-bordered select-sm" bind:value={barangay_id} required>
						<option value="">Select barangay...</option>
						{#each barangays as b}
							<option value={b._id}>{b.name}</option>
						{/each}
					</select>
				</div>
				<div class="form-control">
					<label class="label"><span class="label-text">Sitio</span></label>
					<input type="text" class="input input-bordered input-sm" bind:value={sitio} />
				</div>
				<div class="form-control">
					<label class="label"><span class="label-text">Purok</span></label>
					<input type="text" class="input input-bordered input-sm" bind:value={purok} />
				</div>
				<div class="form-control">
					<label class="label"><span class="label-text">Street</span></label>
					<input type="text" class="input input-bordered input-sm" bind:value={street} />
				</div>
			</div>

			<div class="divider text-sm font-medium text-base-content/60 mt-4">Status</div>

			<div class="flex flex-wrap gap-6">
				<label class="flex items-center gap-2 cursor-pointer">
					<input type="checkbox" class="checkbox checkbox-warning checkbox-sm" bind:checked={pwd} />
					<span class="text-sm">Person with Disability (PWD)</span>
				</label>
				<label class="flex items-center gap-2 cursor-pointer">
					<input type="checkbox" class="checkbox checkbox-error checkbox-sm" bind:checked={deceased} />
					<span class="text-sm">Deceased</span>
				</label>
				{#if deceased}
					<div class="form-control">
						<label class="label"><span class="label-text">Date of Death</span></label>
						<input type="date" class="input input-bordered input-sm" bind:value={dateofdeath} />
					</div>
				{/if}
			</div>

			<div class="modal-action">
				<button type="button" class="btn" onclick={handleClose} disabled={saving}>Cancel</button>
				<button type="submit" class="btn btn-primary hover:text-white" disabled={saving}>
					{#if saving}<span class="loading loading-spinner loading-sm"></span>{:else}Save Changes{/if}
				</button>
			</div>
		</form>
	</div>
</dialog>
