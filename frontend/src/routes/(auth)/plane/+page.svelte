<script lang="ts">
	import { ApiError, api, type Plane } from '#lib/api.ts';

	let { data } = $props();
	let planeOverrides = $state<Plane[] | null>(null);
	let planes = $derived(planeOverrides ?? data.planes);
	let types = $derived(data.types);
	let dialog: HTMLDialogElement;
	let form = $state({ registration: '', type: '' });
	let errorMessage = $state<string | null>(null);
	let isSubmitting = $state(false);

	function openDialog() {
		form = { registration: '', type: types[0]?.icaoName ?? '' };
		errorMessage = null;
		dialog.showModal();
	}

	async function createPlane(event: SubmitEvent) {
		event.preventDefault();
		if (isSubmitting) return;

		isSubmitting = true;
		errorMessage = null;
		try {
			const createdPlane = await api<Plane>('/planes', {
				method: 'POST',
				body: JSON.stringify(form)
			});
			planeOverrides = [...planes, createdPlane].sort((a, b) =>
				a.registration.localeCompare(b.registration)
			);
			dialog.close();
		} catch (error) {
			errorMessage =
				error instanceof ApiError ? error.apiErrorMessage() : 'Failed to create plane';
			if (!(error instanceof ApiError)) console.error(error);
		} finally {
			isSubmitting = false;
		}
	}

	async function deletePlane(registration: string) {
		if (!confirm(`Delete the plane "${registration}"?`)) return;

		try {
			await api(`/planes/${encodeURIComponent(registration)}`, { method: 'DELETE' });
			planeOverrides = planes.filter((plane) => plane.registration !== registration);
		} catch (error) {
			const message =
				error instanceof ApiError ? error.apiErrorMessage() : 'Failed to delete plane';
			alert(`Failed to delete plane: ${message}`);
			if (!(error instanceof ApiError)) console.error(error);
		}
	}
</script>

<header class="flex items-center justify-between">
	<h1>Planes</h1>
	<button type="button" class="rounded bg-gray-600 px-4 py-2 text-white" onclick={openDialog}>
		Create plane
	</button>
</header>

<ul class="list-disc">
	{#each planes as plane (plane.registration)}
		<li class="flex items-center justify-between">
			<span>{plane.registration} — {plane.icaoName} ({plane.manufacturer})</span>
			<button
				type="button"
				class="rounded bg-red-600 px-2 py-1 text-white"
				onclick={() => deletePlane(plane.registration)}
			>
				Delete
			</button>
		</li>
	{/each}
</ul>

<dialog
	bind:this={dialog}
	aria-labelledby="create-plane-title"
	class="w-full max-w-md rounded-lg p-6 shadow-xl"
>
	<h2 id="create-plane-title" class="mb-4 text-xl font-semibold">Create plane</h2>
	<form class="flex flex-col gap-4" onsubmit={createPlane}>
		<label class="flex flex-col gap-1">
			Registration
			<input
				class="rounded border px-3 py-2"
				type="text"
				name="registration"
				maxlength="6"
				required
				disabled={isSubmitting}
				bind:value={form.registration}
			/>
		</label>
		<label class="flex flex-col gap-1">
			Plane type
			<select
				class="rounded border px-3 py-2"
				name="type"
				required
				disabled={isSubmitting || types.length === 0}
				bind:value={form.type}
			>
				<option value="" disabled>Select a plane type</option>
				{#each types as type (type.icaoName)}
					<option value={type.icaoName}>{type.icaoName} — {type.manufacturer}</option>
				{/each}
			</select>
		</label>
		{#if types.length === 0}
			<p role="status">Create a plane type before adding a plane.</p>
		{/if}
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
				class="rounded bg-gray-600 px-4 py-2 text-white disabled:opacity-50"
				disabled={isSubmitting || types.length === 0}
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
