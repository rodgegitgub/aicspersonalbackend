<script lang="ts">
	import { enhance } from "$app/forms";
	import { currentUser } from "$lib/stores/auth";

	let dialog: HTMLDialogElement;

	let user = $state<Record<string, unknown> | null>(null);
	currentUser.subscribe((u) => { user = u; });

	let { open, entry = null, onClose }: { open: boolean; entry?: Record<string, unknown> | null; onClose: () => void } = $props();

	let selectedType = $state("");
	let selectedYear = $state("");
	let selectedStatus = $state("Active");

	let isEditing = $derived(entry !== null);
	let budgetTitle = $derived(selectedType === "AICS Budget" ? "AICS" : selectedType === "MAIP Budget" ? "MAIP" : "");

	const handleClose = () => {
		dialog?.close();
		onClose();
	};

	$effect(() => {
		if (open && dialog) {
			if (entry) {
				selectedType = (entry.type as string) || "";
				selectedYear = String(entry.year || "");
				selectedStatus = (entry.status as string) || "Active";
			} else {
				selectedType = "";
				selectedYear = "";
				selectedStatus = "Active";
			}
			dialog.showModal();
		}
	});
</script>

<dialog class="modal" bind:this={dialog} onclose={onClose}>
	<div class="modal-box">
		<form method="POST" action={isEditing ? "?/updateBudgetYear" : "?/createBudgetYear"} use:enhance={() => {
			return async ({ formData, result, update }) => {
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

			<h3 class="text-lg font-bold mb-4">{isEditing ? "Edit Budget Year" : "Add Budget Year"}</h3>

			<input type="hidden" name="userId" value={user?._id as string || ""} />
			<input type="hidden" name="userName" value={user?.name as string || ""} />
			{#if isEditing}
				<input type="hidden" name="id" value={entry!._id as string} />
			{/if}
			<input type="hidden" name="title" value={budgetTitle} />

			<fieldset class="form-control mb-3">
				<legend class="label"><span class="label-text">Type</span></legend>
				<div class="flex gap-4">
					<label class="flex items-center gap-2 cursor-pointer">
						<input type="radio" name="type" value="AICS Budget" class="radio radio-primary" bind:group={selectedType} />
						AICS Budget
					</label>
					<label class="flex items-center gap-2 cursor-pointer">
						<input type="radio" name="type" value="MAIP Budget" class="radio radio-primary" bind:group={selectedType} />
						MAIP Budget
					</label>
				</div>
			</fieldset>

			<div class="form-control mb-3">
				<label class="label" for="year-select"><span class="label-text">Year</span></label>
				<select id="year-select" name="year" class="select select-bordered w-full" required bind:value={selectedYear}>
					{#each Array.from({ length: 5 }, (_, i) => new Date().getFullYear() + i) as year}
						<option value={String(year)}>{year}</option>
					{/each}
				</select>
			</div>

			{#if isEditing}
				<div class="form-control mb-3">
					<label class="label" for="status-select"><span class="label-text">Status</span></label>
					<select id="status-select" name="status" class="select select-bordered w-full" bind:value={selectedStatus}>
						<option value="Active">Active</option>
						<option value="Inactive">Inactive</option>
					</select>
				</div>
			{/if}

			<div class="modal-action">
				<button type="button" class="btn" onclick={handleClose}>Cancel</button>
				<button type="submit" class="btn btn-primary hover:text-white" disabled={!selectedType}>Save</button>
			</div>
		</form>
	</div>
</dialog>
