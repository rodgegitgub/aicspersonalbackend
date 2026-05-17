<script lang="ts">
	import { goto } from "$app/navigation";
	import { login } from "$lib/stores/auth";

	const LOGIN_API = "http://localhost:2036/aics-sys/api/login";

	let username = $state("");
	let password = $state("");
	let error = $state("");
	let loading = $state(false);

	async function handleLogin(e: Event) {
		e.preventDefault();
		error = "";
		loading = true;

		try {
			const res = await fetch(LOGIN_API, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ username, password })
			});
			const result = await res.json();

			if (!res.ok) {
				error = result.error || "Login failed";
				return;
			}

			const u = result.data;
			login(u);
			const officeId = typeof u.officeId === "object" && u.officeId?._id ? u.officeId._id : u.officeId;
			if (officeId) {
				goto("/office-page/" + officeId);
			} else {
				goto("/dashboard");
			}
		} catch (err) {
			error = "Unable to connect to server";
		} finally {
			loading = false;
		}
	}
</script>

<div class="flex items-center justify-center min-h-[60vh]">
	<div class="card bg-base-100 border border-base-200 shadow-xl w-full max-w-md animate-[fadeIn_0.3s_ease-out]">
		<div class="card-body p-8">
			<div class="text-center mb-4">
				<img src="/lgulogo.png" alt="Bislig City" class="h-16 w-auto mx-auto drop-shadow-sm" />
				<h2 class="text-xl font-bold mt-3">Assistance to Individuals in Crisis Situations</h2>
				<p class="text-sm text-base-content/60">Bislig City, Surigao del Sur</p>
			</div>
			<div class="divider my-2"></div>
			<p class="text-lg font-semibold text-center">Login</p>

			<form class="mt-6 flex flex-col gap-4" onsubmit={handleLogin}>
				<label class="form-control w-full">
					<div class="label"><span class="label-text font-medium">Username</span></div>
					<input type="text" class="input input-bordered w-full focus:input-primary" placeholder="Enter your username" bind:value={username} disabled={loading} />
				</label>
				<label class="form-control w-full">
					<div class="label"><span class="label-text font-medium">Password</span></div>
					<input type="password" class="input input-bordered w-full focus:input-primary" placeholder="Enter your password" bind:value={password} disabled={loading} />
				</label>

				{#if error}
					<div class="alert alert-error text-sm py-2">{error}</div>
				{/if}

				<button type="submit" class="btn btn-primary w-full mt-2" disabled={loading}>
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" /></svg>
					{loading ? "Signing in..." : "Login"}
				</button>
			</form>
		</div>
	</div>
</div>

<style>
	@keyframes fadeIn {
		from { opacity: 0; transform: translateY(8px); }
		to   { opacity: 1; transform: translateY(0); }
	}
</style>
