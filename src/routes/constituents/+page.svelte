<script lang="ts">
	import AddConstituent from "$lib/modals/AddConstituent.svelte";
	import AddDependent from "$lib/modals/AddDependent.svelte";
	import EditConstituent from "$lib/modals/EditConstituent.svelte";
	import EditDependent from "$lib/modals/EditDependent.svelte";

	let { data } = $props();

	let expandedId = $state<string | null>(null);
	let query = $state("");
	let showAddModal = $state(false);
	let addDepTarget = $state<{ id: string; name: string } | null>(null);
	let editTarget = $state<any>(null);
	let editDepTarget = $state<{ constituentId: string; constituentName: string; depIndex: number; dependent: any } | null>(null);

	function toggle(id: string) {
		expandedId = expandedId === id ? null : id;
	}

	function openAddDep(c: any) {
		addDepTarget = { id: c._id, name: c.hoh_firstname + " " + c.hoh_lastname };
	}

	function matchesQuery(c: any, q: string): boolean {
		if (!q.trim()) return true;
		const lower = q.toLowerCase();
		const hohMatch = (c.hoh_lastname + " " + c.hoh_firstname + " " + (c.hoh_middlename || "")).toLowerCase().includes(lower);
		if (hohMatch) return true;
		if (c.hoh_dependents) {
			for (const d of c.hoh_dependents) {
				const depMatch = (d.depend_lastname + " " + d.depend_firstname).toLowerCase().includes(lower);
				if (depMatch) return true;
			}
		}
		return false;
	}

	let filtered = $derived(data.constituents.filter((c: any) => matchesQuery(c, query)));
	let page = $state(0);
	let pageSize = 10;
	let totalPages = $derived(Math.max(1, Math.ceil(filtered.length / pageSize)));
	let paginated = $derived(filtered.slice(page * pageSize, (page + 1) * pageSize));

	$effect(() => {
		if (page >= totalPages) page = Math.max(0, totalPages - 1);
	});

	function calcAge(birthdate: string) {
		if (!birthdate) return "—";
		const today = new Date();
		const birth = new Date(birthdate);
		let age = today.getFullYear() - birth.getFullYear();
		const m = today.getMonth() - birth.getMonth();
		if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
		return age;
	}
</script>

<svelte:head>
	<title>Constituents</title>
</svelte:head>

<div class="flex items-center justify-between mb-6">
	<div>
		<h1 class="text-2xl font-bold">Constituents</h1>
		<p class="text-sm text-base-content/60 mt-1">Household head registry</p>
	</div>
	<button class="btn btn-outline btn-primary btn-square btn-lg" aria-label="Add Constituent" onclick={() => showAddModal = true}>
		<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
	</button>
</div>

<div class="bg-base-100 border border-base-200 rounded-box shadow-sm mt-6">
	<div class="px-4 pt-4 pb-2 text-lg font-semibold">
		Household Heads
		<span class="badge badge-ghost badge-sm ml-2">{data.constituents.length}</span>
	</div>
	<div class="px-4 pb-1">
		<div class="flex flex-wrap gap-2 items-center text-xs text-base-content/60 px-2 py-1">
			<span class="font-medium">Total:</span>
			<span class="badge badge-primary badge-sm">{data.constituents.length}</span>
			<span class="font-medium ml-2">With dependents:</span>
			<span class="badge badge-info badge-sm">{data.constituents.filter((c: any) => c.hoh_dependents?.length > 0).length}</span>
			<div class="ml-auto flex items-center gap-2">
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4"><path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
				<input type="search" placeholder="Search name..." bind:value={query} class="input input-xs input-bordered w-48" />
			</div>
		</div>
	</div>
	<div class="px-4 pb-4">
		<div class="overflow-x-auto">
			<table class="table table-sm table-zebra">
				<thead>
					<tr>
						<th></th>
						<th>Last Name</th>
						<th>First Name</th>
						<th>Gender</th>
						<th>Age</th>
						<th>Barangay</th>
						<th class="text-center">PWD</th>
						<th class="text-center">Deceased</th>
						<th class="text-center">Dependents</th>
						<th class="text-center">Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each paginated as c}
						<tr class="hover cursor-pointer" onclick={() => toggle(c._id)}>
							<td class="w-6">
								<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="size-4 text-base-content/40 transition-transform duration-200 {expandedId === c._id ? 'rotate-90' : ''}"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
							</td>
							<td>
								<span class="font-semibold">{c.hoh_lastname}</span>
								<span class="badge badge-primary badge-xs ml-1">Head</span>
							</td>
							<td class="font-medium">{c.hoh_firstname}</td>
							<td>{c.hoh_gender === "Male" ? "M" : "F"}</td>
							<td class="font-mono text-xs">{calcAge(c.hoh_birthdate)}</td>
							<td class="text-xs">{c.hoh_barangay_id?.name || data.barangayMap[c.hoh_barangay_id] || "—"}</td>
							<td class="text-center">{#if c.hoh_pwd}<span class="text-warning font-bold">✓</span>{/if}</td>
							<td class="text-center">{#if c.hoh_deceased}<span class="text-error font-bold">✕</span>{/if}</td>
							<td class="text-center font-mono text-xs">{(c.hoh_dependents || []).length || "—"}</td>
							<td class="text-center">
								<button class="btn btn-ghost btn-xs" onclick={() => editTarget = c} title="Edit constituent">
									<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4"><path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" /></svg>
								</button>
							</td>
						</tr>
						{#if expandedId === c._id}
							<tr>
								<td colspan="10" class="p-0 bg-base-200/50">
									<div class="px-6 py-3">
										<div class="flex items-center justify-between mb-2">
											<div class="text-xs font-semibold uppercase tracking-wider text-base-content/50">Dependents of {c.hoh_firstname} {c.hoh_lastname}</div>
											<button class="btn btn-outline btn-primary btn-xs" onclick={() => openAddDep(c)}>
												<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="size-3.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
												Add Dependent
											</button>
										</div>
										{#if c.hoh_dependents && c.hoh_dependents.length > 0}
											<div class="border-l-2 border-primary/30 pl-4">
												<table class="table table-xs">
													<thead>
														<tr>
															<th>Last Name</th>
															<th>First Name</th>
															<th>Gender</th>
															<th>Age</th>
															<th>Relation</th>
															<th class="text-center">PWD</th>
															<th class="text-center">Actions</th>
														</tr>
													</thead>
													<tbody>
														{#each c.hoh_dependents as d, i}
															<tr>
																<td>{d.depend_lastname}</td>
																<td>{d.depend_firstname}</td>
																<td>{d.depend_gender === "Male" ? "M" : "F"}</td>
																<td class="font-mono text-xs">{calcAge(d.depend_birthdate)}</td>
																<td><span class="badge badge-ghost badge-xs">{d.depend_relation}</span></td>
																<td class="text-center">{#if d.depend_pwd}<span class="text-warning font-bold">✓</span>{/if}</td>
																<td class="text-center">
																	<button class="btn btn-ghost btn-xs" onclick={() => editDepTarget = { constituentId: c._id, constituentName: c.hoh_firstname + " " + c.hoh_lastname, depIndex: i, dependent: d }} title="Edit dependent">
																		<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-3.5"><path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" /></svg>
																	</button>
																</td>
															</tr>
														{/each}
													</tbody>
												</table>
											</div>
										{:else}
											<p class="text-sm text-base-content/40 italic">No dependents recorded.</p>
										{/if}
									</div>
								</td>
							</tr>
						{/if}
					{/each}
				</tbody>
			</table>
		</div>
		{#if totalPages > 1}
			<div class="flex items-center justify-between px-4 py-3 border-t border-base-200">
				<div class="text-xs text-base-content/50">Page {page + 1} of {totalPages} ({filtered.length} entries)</div>
				<div class="join">
					<button class="join-item btn btn-sm" disabled={page === 0} onclick={() => page = 0}>
						<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="size-4"><path stroke-linecap="round" stroke-linejoin="round" d="M18.75 19.5l-7.5-7.5 7.5-7.5m-6 15L5.25 12l7.5-7.5" /></svg>
					</button>
					<button class="join-item btn btn-sm" disabled={page === 0} onclick={() => page = page - 1}>«</button>
					{#each { length: Math.min(totalPages, 5) } as _, i}
						{@const p = totalPages <= 5 ? i : (page < 3 ? i : (page > totalPages - 4 ? totalPages - 5 + i : page - 2 + i))}
						<button class="join-item btn btn-sm {p === page ? 'btn-primary' : ''}" onclick={() => page = p}>{p + 1}</button>
					{/each}
					<button class="join-item btn btn-sm" disabled={page >= totalPages - 1} onclick={() => page = page + 1}>»</button>
					<button class="join-item btn btn-sm" disabled={page >= totalPages - 1} onclick={() => page = totalPages - 1}>
						<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="size-4"><path stroke-linecap="round" stroke-linejoin="round" d="M5.25 4.5l7.5 7.5-7.5 7.5m6-15l7.5 7.5-7.5 7.5" /></svg>
					</button>
				</div>
			</div>
		{/if}
	</div>
</div>

{#if filtered.length === 0}
	<div class="flex flex-col items-center justify-center py-16 text-base-content/40">
		<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1" stroke="currentColor" class="size-12 mb-3"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>
		<p class="text-sm">{query ? "No matching constituents." : "No constituents found."}</p>
	</div>
{/if}

<AddConstituent open={showAddModal} onClose={() => showAddModal = false} barangays={data.barangays} />

<EditConstituent open={editTarget !== null} onClose={() => editTarget = null} constituent={editTarget} barangays={data.barangays} />

<AddDependent
	open={addDepTarget !== null}
	onClose={() => addDepTarget = null}
	constituentId={addDepTarget?.id ?? ""}
	constituentName={addDepTarget?.name ?? ""}
/>

<EditDependent
	open={editDepTarget !== null}
	onClose={() => editDepTarget = null}
	constituentId={editDepTarget?.constituentId ?? ""}
	constituentName={editDepTarget?.constituentName ?? ""}
	depIndex={editDepTarget?.depIndex ?? 0}
	dependent={editDepTarget?.dependent ?? null}
/>
