<script lang="ts">
	import { Plus, Trash2, Save, ArrowLeft } from 'lucide-svelte';
	let ingredientRows = $state([{ ingredient: '', quantity: '', unit: 'g' }]);

	function addRow() {
		ingredientRows = [...ingredientRows, { ingredient: '', quantity: '', unit: 'g' }];
	}

	function removeRow(index: number) {
		ingredientRows = ingredientRows.filter((_, i) => i !== index);
	}
</script>

<div class="mx-auto max-w-4xl px-4 py-8">
	<div class="mb-6 flex items-center justify-between">
		<h1 class="flex items-center gap-2 text-3xl font-bold">Neues Met-Rezept</h1>
		<a href="/recipes" class="btn btn-ghost btn-sm">
			<ArrowLeft class="mr-2 h-4 w-4" /> Zurück
		</a>
	</div>

	<form method="POST" class="rounded-box border border-base-300 bg-base-100 p-6 shadow-xl">
		<!-- General Info -->
		<div class="form-control mb-4">
			<label class="label"><span class="label-text font-semibold">Rezeptname *</span></label>
			<input
				type="text"
				name="name"
				required
				class="input-bordered input w-full"
				placeholder="z.B. Honigwein Klassik"
			/>
		</div>

		<div class="form-control mb-6">
			<label class="label"><span class="label-text font-semibold">Beschreibung</span></label>
			<textarea
				name="description"
				class="textarea-bordered textarea h-24 w-full"
				placeholder="Kurze Beschreibung des Rezepts..."
			></textarea>
		</div>

		<div class="divider">Zutaten</div>

		<!-- Dynamic Ingredients -->
		<div class="mb-6 space-y-3">
			<div class="grid grid-cols-12 gap-3 px-1 text-sm font-semibold text-base-content/70">
				<div class="col-span-3">Menge</div>
				<div class="col-span-3">Einheit</div>
				<div class="col-span-5">Zutat</div>
				<div class="col-span-1 text-center">Löschen</div>
			</div>

			{#each ingredientRows as row, i}
				<div class="grid grid-cols-12 items-center gap-3">
					<div class="col-span-3">
						<input
							type="number"
							step="0.1"
							name="quantity[]"
							bind:value={row.quantity}
							class="input-bordered input input-sm w-full"
							placeholder="z.B. 3"
							min="0"
							required
						/>
					</div>
					<div class="col-span-3">
						<select
							name="unit[]"
							bind:value={row.unit}
							class="select-bordered select w-full select-sm"
							required
						>
							<option value="g">g</option>
							<option value="kg">kg</option>
							<option value="ml">ml</option>
							<option value="l">l</option>
							<option value="EL">EL</option>
							<option value="TL">TL</option>
							<option value="Prise">Prise</option>
							<option value="Stück">Stück</option>
							<option value="Tropfen">Tropfen</option>
							<option value="Päckchen">Päckchen</option>
						</select>
					</div>
					<div class="col-span-5">
						<input
							type="text"
							name="ingredient[]"
							bind:value={row.ingredient}
							class="input-bordered input input-sm w-full"
							placeholder="Kastanienhonig"
							required
						/>
					</div>
					<div class="col-span-1 text-center">
						<button
							type="button"
							class="btn px-1 text-error btn-ghost btn-sm"
							onclick={() => removeRow(i)}
						>
							<Trash2 class="h-4 w-4" />
						</button>
					</div>
				</div>
			{/each}

			<div class="pt-2">
				<button type="button" class="btn btn-outline btn-sm btn-primary" onclick={addRow}>
					<Plus class="mr-2 h-4 w-4" /> Zutat hinzufügen
				</button>
			</div>
		</div>

		<div class="divider">Anleitung & Schritte</div>

		<!-- Instructions -->
		<div class="form-control mb-8">
			<label class="label"><span class="label-text font-semibold">Anleitung *</span></label>
			<p class="mb-2 text-xs text-base-content/70">Die Schritte zur Zubereitung des Ansatzes.</p>
			<textarea
				name="instructions"
				required
				class="textarea-bordered textarea h-48 w-full font-mono text-sm leading-relaxed"
				placeholder="- Honig in handwarmem Wasser auflösen..."
			></textarea>
		</div>

		<!-- Submit -->
		<div class="flex justify-end gap-3">
			<a href="/recipes" class="btn btn-ghost">Abbrechen</a>
			<button type="submit" class="btn btn-primary">
				<Save class="mr-2 h-5 w-5" /> Rezept speichern
			</button>
		</div>
	</form>
</div>
