<script lang="ts">
	import { goto } from "$app/navigation";

	let username = $state("");
	let password = $state("");

	function handleLogin(e: Event) {
		e.preventDefault();
		goto("/dashboard");
	}
</script>

<div class="flex items-center justify-center min-h-[60vh]">
	<div class="card bg-base-100 border border-base-200 shadow-sm w-full max-w-md">
		<div class="card-body p-8">
			<div class="text-center mb-4">
				<img src="/lgulogo.png" alt="Bislig City" class="h-14 w-auto mx-auto" />
				<h2 class="text-xl font-bold mt-2">Assistance to Individuals in Crisis Situations</h2>
				<p class="text-sm text-base-content/60">Bislig City, Surigao del Sur</p>
			</div>
			<div class="divider my-2"></div>
			<h1 class="text-xl font-semibold text-center">Login</h1>

			<form class="mt-6 flex flex-col gap-4" onsubmit={handleLogin}>
				<label class="form-control w-full">
					<div class="label"><span class="label-text">Username</span></div>
					<input type="text" class="input input-bordered w-full" bind:value={username} />
				</label>
				<label class="form-control w-full">
					<div class="label"><span class="label-text">Password</span></div>
					<input type="password" class="input input-bordered w-full" bind:value={password} />
				</label>
				<button type="submit" class="btn btn-primary w-full mt-2">Login</button>
			</form>
		</div>
	</div>
</div>
