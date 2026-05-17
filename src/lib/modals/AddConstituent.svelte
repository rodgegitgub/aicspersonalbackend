<script lang="ts">
	import { invalidateAll } from "$app/navigation";
	import { currentUser } from "$lib/stores/auth";

	let dialog: HTMLDialogElement;
	let user = $state<Record<string, unknown> | null>(null);
	currentUser.subscribe((u) => { user = u; });

	let { open, onClose, barangays }: { open: boolean; onClose: () => void; barangays: Array<{ _id: string; name: string }> } = $props();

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

	interface Dependent {
		lastname: string;
		firstname: string;
		middlename: string;
		ext: string;
		gender: string;
		birthdate: string;
		relation: string;
		pwd: boolean;
	}
	let dependents = $state<Dependent[]>([]);

	function addDependent() {
		dependents = [...dependents, { lastname: "", firstname: "", middlename: "", ext: "", gender: "Male", birthdate: "", relation: "", pwd: false }];
	}

	function removeDependent(idx: number) {
		dependents = dependents.filter((_, i) => i !== idx);
	}

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	function resetForm() {
		lastname = ""; firstname = ""; middlename = ""; suffix = "";
		gender = "Male"; birthdate = ""; barangay_id = "";
		sitio = ""; purok = ""; street = "";
		pwd = false; deceased = false; dateofdeath = "";
		dependents = [];
		error = "";
	}

	$effect(() => {
		if (open && dialog) {
			resetForm();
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
				hoh_dateofdeath: deceased && dateofdeath ? new Date(dateofdeath).toISOString() : undefined,
				hoh_dependents: dependents
					.filter(d => d.lastname.trim() && d.firstname.trim() && d.birthdate && d.relation.trim())
					.map(d => ({
						depend_lastname: d.lastname.trim(),
						depend_firstname: d.firstname.trim(),
						depend_middlename: d.middlename.trim(),
						depend_ext: d.ext.trim(),
						depend_gender: d.gender,
						depend_birthdate: new Date(d.birthdate).toISOString(),
						depend_relation: d.relation.trim(),
						depend_pwd: d.pwd
					}))
			};
			console.log("AddConstituent payload:", JSON.stringify(payload, null, 2));
			const res = await fetch("http://localhost:2036/aics-sys/api/constituents-data", {
				method: "POST",
				headers: { "Content-Type": "application/json", "x-user-id": user?._id as string || "", "x-user-name": user?.name as string || "" },
				body: JSON.stringify(payload)
			});
			const result = await res.json();
			if (!res.ok) throw new Error(result.error || "Failed to save");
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

		<h3 class="text-lg font-bold mb-4">Add Constituent</h3>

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

			<div class="divider text-sm font-medium text-base-content/60 mt-4 flex items-center gap-2">
				<span>Dependents</span>
				<button type="button" class="btn btn-ghost btn-xs btn-circle" onclick={addDependent} title="Add dependent">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="size-4"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
				</button>
			</div>

			{#if dependents.length > 0}
				<div class="space-y-3 mb-2">
					{#each dependents as d, i}
						<div class="border border-base-300 rounded-box p-3 bg-base-200/30">
							<div class="flex items-center justify-between mb-2">
								<span class="text-xs font-semibold text-base-content/50 uppercase tracking-wider">Dependent #{i + 1}</span>
								<button type="button" class="btn btn-ghost btn-xs text-error" onclick={() => removeDependent(i)}>Remove</button>
							</div>
							<div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
								<div class="form-control">
									<label class="label"><span class="label-text text-xs">Last Name</span></label>
									<input type="text" class="input input-bordered input-xs" bind:value={d.lastname} />
								</div>
								<div class="form-control">
									<label class="label"><span class="label-text text-xs">First Name</span></label>
									<input type="text" class="input input-bordered input-xs" bind:value={d.firstname} />
								</div>
								<div class="form-control">
									<label class="label"><span class="label-text text-xs">Middle Name</span></label>
									<input type="text" class="input input-bordered input-xs" bind:value={d.middlename} />
								</div>
								<div class="form-control">
									<label class="label"><span class="label-text text-xs">Ext.</span></label>
									<select class="select select-bordered select-xs" bind:value={d.ext}>
										<option value="">None</option>
										<option value="Jr.">Jr.</option>
										<option value="Sr.">Sr.</option>
									</select>
								</div>
								<div class="form-control">
									<label class="label"><span class="label-text text-xs">Gender</span></label>
									<select class="select select-bordered select-xs" bind:value={d.gender}>
										<option value="Male">Male</option>
										<option value="Female">Female</option>
									</select>
								</div>
								<div class="form-control">
									<label class="label"><span class="label-text text-xs">Birthdate</span></label>
									<input type="date" class="input input-bordered input-xs" bind:value={d.birthdate} />
								</div>
								<div class="form-control">
									<label class="label"><span class="label-text text-xs">Relation</span></label>
									<select class="select select-bordered select-xs" bind:value={d.relation}>
										<option value="">Select...</option>
										<option value="Spouse">Spouse</option>
										<option value="Child">Child</option>
										<option value="Parent">Parent</option>
										<option value="Sibling">Sibling</option>
										<option value="Relative">Relative</option>
										<option value="Other">Other</option>
									</select>
								</div>
								<div class="form-control flex flex-row items-end gap-2 pb-1">
									<label class="flex items-center gap-1 cursor-pointer">
										<input type="checkbox" class="checkbox checkbox-warning checkbox-xs" bind:checked={d.pwd} />
										<span class="text-xs">PWD</span>
									</label>
								</div>
							</div>
						</div>
					{/each}
				</div>
			{:else}
				<p class="text-xs text-base-content/40 italic mb-3">No dependents added yet.</p>
			{/if}

			<div class="modal-action">
				<button type="button" class="btn" onclick={handleClose} disabled={saving}>Cancel</button>
				<button type="submit" class="btn btn-primary hover:text-white" disabled={saving}>
					{#if saving}<span class="loading loading-spinner loading-sm"></span>{:else}Save{/if}
				</button>
			</div>
		</form>
	</div>
</dialog>
