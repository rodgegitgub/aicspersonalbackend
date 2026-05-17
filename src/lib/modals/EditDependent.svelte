<script lang="ts">
	import { invalidateAll } from "$app/navigation";
	import { currentUser } from "$lib/stores/auth";

	let dialog: HTMLDialogElement;
	let user = $state<Record<string, unknown> | null>(null);
	currentUser.subscribe((u) => { user = u; });

	let { open, onClose, constituentId, constituentName, depIndex, dependent }: { open: boolean; onClose: () => void; constituentId: string; constituentName: string; depIndex: number; dependent: any } = $props();

	let saving = $state(false);
	let error = $state("");

	let lastname = $state("");
	let firstname = $state("");
	let middlename = $state("");
	let ext = $state("");
	let gender = $state("Male");
	let birthdate = $state("");
	let relation = $state("");
	let pwd = $state(false);

	function toDateInput(d: any) {
		if (!d) return "";
		const date = new Date(d);
		if (isNaN(date.getTime())) return "";
		return date.toISOString().split("T")[0];
	}

	function fillForm(d: any) {
		if (!d) return;
		lastname = d.depend_lastname || "";
		firstname = d.depend_firstname || "";
		middlename = d.depend_middlename || "";
		ext = d.depend_ext || "";
		gender = d.depend_gender || "Male";
		birthdate = toDateInput(d.depend_birthdate);
		relation = d.depend_relation || "";
		pwd = d.depend_pwd || false;
	}

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	$effect(() => {
		if (open && dialog) {
			error = "";
			fillForm(dependent);
			dialog.showModal();
		}
	});

	async function handleSubmit(e: Event) {
		e.preventDefault();
		if (!lastname.trim() || !firstname.trim() || !birthdate || !relation.trim()) {
			error = "Last name, first name, birthdate, and relation are required.";
			return;
		}
		saving = true;
		error = "";
		try {
			const payload: Record<string, any> = {};
			payload[`hoh_dependents.${depIndex}.depend_lastname`] = lastname.trim();
			payload[`hoh_dependents.${depIndex}.depend_firstname`] = firstname.trim();
			payload[`hoh_dependents.${depIndex}.depend_middlename`] = middlename.trim();
			payload[`hoh_dependents.${depIndex}.depend_ext`] = ext.trim();
			payload[`hoh_dependents.${depIndex}.depend_gender`] = gender;
			payload[`hoh_dependents.${depIndex}.depend_birthdate`] = new Date(birthdate).toISOString();
			payload[`hoh_dependents.${depIndex}.depend_relation`] = relation.trim();
			payload[`hoh_dependents.${depIndex}.depend_pwd`] = pwd;

			const res = await fetch(`http://localhost:2036/aics-sys/api/constituents-data/${constituentId}`, {
				method: "PUT",
				headers: { "Content-Type": "application/json", "x-user-id": user?._id as string || "", "x-user-name": user?.name as string || "" },
				body: JSON.stringify({ $set: payload })
			});
			if (!res.ok) {
				const result = await res.json();
				throw new Error(result.error || "Failed to update dependent");
			}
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
	<div class="modal-box max-w-lg">
		<button type="button" class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" aria-label="Close" onclick={handleClose}>
			<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 18L18 6M6 6l12 12" /></svg>
		</button>

		<h3 class="text-lg font-bold mb-1">Edit Dependent</h3>
		<p class="text-sm text-base-content/60 mb-4">{dependent?.depend_firstname} {dependent?.depend_lastname} — {constituentName}</p>

		{#if error}
			<div class="alert alert-error mb-4 py-2 text-sm">{error}</div>
		{/if}

		<form onsubmit={handleSubmit}>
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
					<label class="label"><span class="label-text">Ext.</span></label>
					<select class="select select-bordered select-sm" bind:value={ext}>
						<option value="">None</option>
						<option value="Jr.">Jr.</option>
						<option value="Sr.">Sr.</option>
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
				<div class="form-control">
					<label class="label"><span class="label-text">Relation <span class="text-error">*</span></span></label>
					<select class="select select-bordered select-sm" bind:value={relation} required>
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
					<label class="flex items-center gap-2 cursor-pointer">
						<input type="checkbox" class="checkbox checkbox-warning checkbox-sm" bind:checked={pwd} />
						<span class="text-sm">PWD</span>
					</label>
				</div>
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
