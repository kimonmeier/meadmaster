<script lang="ts">
	import type { PageData } from './$types';
	import { enhance } from '$app/forms';

	let { data }: { data: PageData } = $props();
</script>

<div class="mx-auto flex w-full max-w-6xl grow flex-col px-4 py-8">
	<h1 class="mb-8 text-4xl font-bold">Gärgefässe / Gärballons</h1>

	<div class="grid grid-cols-1 gap-8 md:grid-cols-3">
		<div class="md:col-span-2">
			{#if data.vessels.length === 0}
				<div class="alert alert-info">Keine Gärgefässe gefunden.</div>
			{:else}
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					{#each data.vessels as vessel (vessel.id)}
						<div class="card border border-base-300 bg-base-100 shadow-xl">
							<div class="card-body">
								<h2 class="card-title">{vessel.name}</h2>
								<p>Volumen: {vessel.volume} L</p>
								<p>Material: {vessel.material}</p>
								{#if vessel.notes}<p class="text-sm opacity-70">Notizen: {vessel.notes}</p>{/if}
								<div class="mt-4 card-actions justify-end">
									<form method="POST" action="?/delete" use:enhance>
										<input type="hidden" name="id" value={vessel.id} />
										<button class="btn btn-sm btn-error">Löschen</button>
									</form>
								</div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<div class="card self-start bg-base-200 shadow-xl">
			<div class="card-body">
				<h2 class="card-title">Neues Gefäss hinzufügen</h2>
				<form method="POST" action="?/add" use:enhance class="flex flex-col gap-4">
					<div class="form-control">
						<label for="name" class="label"><span class="label-text">Name</span></label>
						<input
							type="text"
							name="name"
							id="name"
							required
							class="input-bordered input"
							placeholder="z.B. Ballon 1"
						/>
					</div>
					<div class="form-control">
						<label for="volume" class="label"
							><span class="label-text">Volumen (in Liter)</span></label
						>
						<input
							type="number"
							step="0.1"
							name="volume"
							id="volume"
							required
							class="input-bordered input"
							placeholder="z.B. 10"
						/>
					</div>
					<div class="form-control">
						<label for="material" class="label"><span class="label-text">Material</span></label>
						<select name="material" id="material" class="select-bordered select" required>
							<option value="Glas">Glas</option>
							<option value="Plastik">Plastik / Kunststoff</option>
							<option value="Edelstahl">Edelstahl</option>
							<option value="Holz">Holz</option>
						</select>
					</div>
					<div class="form-control">
						<label for="notes" class="label"
							><span class="label-text">Notizen (optional)</span></label
						>
						<textarea name="notes" id="notes" class="textarea-bordered textarea"></textarea>
					</div>
					<button type="submit" class="btn mt-4 btn-primary">Hinzufügen</button>
				</form>
			</div>
		</div>
	</div>
</div>
