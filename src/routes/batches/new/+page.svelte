<script lang="ts">
	import type { PageData } from './$types';
	import { ArrowLeft, Save } from 'lucide-svelte';
	import { BatchState } from '$lib/shared/enums/BatchState';
	import { resolve } from '$app/paths';

	let { data }: { data: PageData } = $props();
</script>

<div class="mx-auto max-w-3xl px-4 py-8">
	<div class="mb-6 flex items-center justify-between">
		<h1 class="flex items-center gap-2 text-3xl font-bold">Neuer Ansatz</h1>
		<a href={resolve('/batches')} class="btn btn-ghost btn-sm">
			<ArrowLeft class="mr-2 h-4 w-4" /> Zurück
		</a>
	</div>

	<form method="POST" class="rounded-box border border-base-300 bg-base-100 p-6 shadow-xl">
		<div class="form-control mb-4">
			<label for="name" class="label"
				><span class="label-text font-semibold">Name des Ansatzes *</span></label
			>
			<input
				type="text"
				name="name"
				id="name"
				required
				class="input-bordered input w-full"
				placeholder="z.B. Sommer-Met 2026"
			/>
		</div>

		<div class="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
			<div class="form-control">
				<label for="recipeId" class="label"
					><span class="label-text font-semibold">Rezept *</span></label
				>
				{#if data.recipes.length === 0}
					<div class="mb-2 text-sm text-error">
						Es gibt noch keine Rezepte. Bitte lege zuerst eins an.
					</div>
					<select name="recipeId" id="recipeId" class="select-bordered select" disabled required>
						<option value="" disabled selected>Kein Rezept vorhanden</option>
					</select>
				{:else}
					<select name="recipeId" id="recipeId" class="select-bordered select" required>
						<option value="" disabled selected>Rezept auswählen</option>
						{#each data.recipes as r (r.id)}
							<option value={r.id}>{r.name}</option>
						{/each}
					</select>
				{/if}
			</div>

			<div class="form-control">
				<label for="startDate" class="label"
					><span class="label-text font-semibold">Startdatum *</span></label
				>
				<input
					type="date"
					name="startDate"
					id="startDate"
					required
					class="input-bordered input w-full"
					value={new Date().toISOString().split('T')[0]}
				/>
			</div>
		</div>

		<div class="form-control mb-4">
			<label for="state" class="label"
				><span class="label-text font-semibold">Aktueller Status</span></label
			>
			<select name="state" id="state" class="select-bordered select">
				<option value={BatchState.PLANNED}>Geplant (Noch nicht gestartet)</option>
				<option value={BatchState.FERMENTING} selected>Gärung (Aktiv)</option>
				<option value={BatchState.AGING_CELLAR}>Keller / Alterung</option>
				<option value={BatchState.BOTTLED}>Abgefüllt</option>
			</select>
		</div>

		<div class="form-control mb-4">
			<label for="vesselId" class="label"
				><span class="label-text font-semibold">Gärgefäss (optional)</span>
			</label>
			<select name="vesselId" id="vesselId" class="select-bordered select">
				<option value="">Kein Gefäss ausgewählt</option>
				{#each data.vessels as v (v.id)}
					<option value={v.id}>{v.name} ({v.volume}L, {v.material})</option>
				{/each}
			</select>
		</div>

		<div class="form-control mb-8">
			<label for="description" class="label"
				><span class="label-text font-semibold">Kurzbeschreibung / Ziel</span>
			</label>
			<textarea
				name="description"
				id="description"
				class="textarea-bordered textarea h-24 w-full"
				placeholder="z.B. Ich probiere diesmal eine neue Hefe..."
			></textarea>
		</div>

		<!-- Submit -->
		<div class="flex justify-end gap-3">
			<a href={resolve('/batches')} class="btn btn-ghost">Abbrechen</a>
			<button type="submit" class="btn btn-secondary" disabled={data.recipes.length === 0}>
				<Save class="mr-2 h-5 w-5" /> Ansatz speichern
			</button>
		</div>
	</form>
</div>
