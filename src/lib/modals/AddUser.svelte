<script lang="ts">
	import { enhance } from "$app/forms";
	import { currentUser } from "$lib/stores/auth";

	let dialog: HTMLDialogElement;

	let { open, onClose, onSave, offices = [] }: { open: boolean; onClose: () => void; onSave: () => void; offices?: Array<{ _id: string; name: string }> } = $props();

	let user = $state<Record<string, unknown> | null>(null);
	currentUser.subscribe((u) => { user = u; });

	let name = $state("");
	let officeId = $state("");
	let status = $state("Active");
	let username = $state("");
	let password = $state("");

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	$effect(() => {
		if (open && dialog) {
			name = "";
			officeId = "";
			status = "Active";
			username = "";
			password = "";
			dialog.showModal();
		}
	});
</script>

<dialog class="modal" bind:this={dialog} onclose={onClose}>
	<div class="modal-box">
		<form method="POST" action="?/createUser" use:enhance={() => {
			return async ({ formData, result, update }) => {
				if (result.type === "success") {
					await update();
					onSave();
				}
			};
		}}>
			<button type="button" class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" aria-label="Close" onclick={handleClose}>
				<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>

			<h3 class="text-lg font-bold mb-4">Add User</h3>

			<input type="hidden" name="userId" value={user?._id as string || ""} />
			<input type="hidden" name="userName" value={user?.name as string || ""} />

			<div class="form-control mb-3">
				<label class="label" for="name-input"><span class="label-text">Name</span></label>
				<input id="name-input" name="name" type="text" class="input input-bordered w-full" required />
			</div>

			<div class="form-control mb-3">
				<label class="label" for="office-select"><span class="label-text">Office Assignment</span></label>
				<select id="office-select" name="officeId" class="select select-bordered w-full" required>
					<option value="">Select office...</option>
					{#each offices as office}
						<option value={office._id}>{office.name}</option>
					{/each}
				</select>
			</div>

			<div class="form-control mb-3">
				<label class="label" for="status-select"><span class="label-text">Status</span></label>
				<select id="status-select" name="status" class="select select-bordered w-full">
					<option value="Active">Active</option>
					<option value="Inactive">Inactive</option>
				</select>
			</div>

			<div class="form-control mb-3">
				<label class="label" for="username-input"><span class="label-text">Username</span></label>
				<input id="username-input" name="username" type="text" class="input input-bordered w-full" required />
			</div>

			<div class="form-control mb-3">
				<label class="label" for="password-input"><span class="label-text">Password</span></label>
				<input id="password-input" name="password" type="password" class="input input-bordered w-full" required />
			</div>

			<div class="modal-action">
				<button type="button" class="btn" onclick={handleClose}>Cancel</button>
				<button type="submit" class="btn btn-primary hover:text-white">Save</button>
			</div>
		</form>
	</div>
</dialog>
