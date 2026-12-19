<script lang="ts">
	import { ApiError, api, type PlaneType } from '#lib/api.ts';

	let { data } = $props();
	let types = $state<PlaneType[]>(data.types);
	let dialog: HTMLDialogElement;
	let form = $state({ icaoName: '', manufacturer: '' });
	let errorMessage = $state<string | null>(null);
	let isSubmitting = $state(false);

	function openDialog() {
		form = { icaoName: '', manufacturer: '' };
		errorMessage = null;
		dialog.showModal();
	}

	async function createPlaneType(event: SubmitEvent) {
		event.preventDefault();
		if (isSubmitting) return;

		isSubmitting = true;
		errorMessage = null;

		try {
			const createdType = await api<PlaneType>('/planeType', {
				method: 'POST',
				body: JSON.stringify(form)
			});
			types = [...types, createdType].sort((a, b) => a.icaoName.localeCompare(b.icaoName));
			dialog.close();
		} catch (error) {
			errorMessage =
				error instanceof ApiError
					? error.apiErrorMessage()
					: 'Failed to create plane type';
			if (!(error instanceof ApiError)) console.error(error);
		} finally {
			isSubmitting = false;
		}
	}

	async function deletePlaneType(icaoName: string) {
		if (!confirm(`Delete the plane type "${icaoName}"?`)) return;

		try {
			await api(`/planeType/${icaoName}`, { method: 'DELETE' });
			types = types.filter((type) => type.icaoName !== icaoName);
		} catch (error) {
			const message =
				error instanceof ApiError
					? error.apiErrorMessage()
					: 'Failed to delete plane type';
			alert(`Failed to delete plane type: ${message}`);
			if (!(error instanceof ApiError)) console.error(error);
		}
	}
</script>

<header class="flex items-center justify-between">
	<h1>Plane Types</h1>
	<button type="button" class="rounded bg-gray-600 px-4 py-2 text-white" onclick={openDialog}>
		Create plane type
	</button>
</header>

<ul class="list-disc">
	{#each types as type (type.icaoName)}
		<li class="flex items-center justify-between">
			<span>{type.icaoName} — {type.manufacturer}</span>
			<button
				type="button"
				class="rounded bg-red-600 px-2 py-1 text-white"
				onclick={() => deletePlaneType(type.icaoName)}
			>
				Delete
			</button>
		</li>
	{/each}
</ul>

<dialog
	bind:this={dialog}
	aria-labelledby="create-plane-type-title"
	class="w-full max-w-md rounded-lg p-6 shadow-xl"
>
	<h2 id="create-plane-type-title" class="mb-4 text-xl font-semibold">Create plane type</h2>
	<form class="flex flex-col gap-4" onsubmit={createPlaneType}>
		<label class="flex flex-col gap-1">
			ICAO name
			<input
				class="rounded border px-3 py-2"
				type="text"
				name="icaoName"
				maxlength="10"
				required
				bind:value={form.icaoName}
			/>
		</label>
		<label class="flex flex-col gap-1">
			Manufacturer
			<input
				class="rounded border px-3 py-2"
				type="text"
				name="manufacturer"
				required
				bind:value={form.manufacturer}
			/>
		</label>
		{#if errorMessage}
			<p class="text-red-700" role="alert">{errorMessage}</p>
		{/if}
		<div class="flex justify-end gap-2">
			<button
				type="button"
				class="rounded border px-4 py-2"
				onclick={() => dialog.close()}
				disabled={isSubmitting}
			>
				Cancel
			</button>
			<button
				type="submit"
				class="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
				disabled={isSubmitting}
			>
				{isSubmitting ? 'Creating…' : 'Create'}
			</button>
		</div>
	</form>
</dialog>

<style>
	dialog::backdrop {
		background: rgb(0 0 0 / 50%);
	}
</style>

