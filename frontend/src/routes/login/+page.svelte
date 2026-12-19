<script lang="ts">
	import { api, ApiError } from '#lib/api.ts';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	let username = $state();
	let password = $state();

	let errorMessage = $state<string | null>(null);

	function submit() {
		errorMessage = null;
		api('/auth/login', {
			method: 'POST',
			body: JSON.stringify({ username, password })
		})
			.then(async () => {
				await goto(resolve('/(auth)/dashboard'));
			})
			.catch((error: ApiError) => {
				console.error(error);
				errorMessage = error.apiErrorMessage();
			});
	}
</script>

<form>
	<input type="text" placeholder="Username" bind:value={username} />
	<input type="password" placeholder="Password" minlength="8" bind:value={password} />
	<button type="submit" onclick={submit}>Login</button>

	{#if errorMessage}
		<div class="rounded-xl bg-red-500">
			<p>
				{errorMessage}
			</p>
		</div>
	{/if}
</form>
