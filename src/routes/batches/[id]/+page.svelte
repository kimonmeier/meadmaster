<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import { ArrowLeft, Clock, History, PlusSquare, Trash2 } from 'lucide-svelte';
	import { BatchState } from '$lib/shared/enums/BatchState';
	import QuillEditor from '$lib/components/quill/QuillEditor.svelte';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let noteHtml = $state('');

	function formatDate(ts: number) {
		return new Date(ts).toLocaleDateString('de-DE');
	}

	function stateName(s: BatchState | null | undefined) {
		if (s == null) return 'Unbekannt';
		switch (s) {
			case BatchState.PLANNED:
				return 'Geplant';
			case BatchState.FERMENTING:
				return 'Gärung';
			case BatchState.AGING_CELLAR:
				return 'Keller/Alterung';
			case BatchState.BOTTLED:
				return 'Abgefüllt';
			case BatchState.CANCELED:
				return 'Abgebrochen';
			default:
				return 'Unbekannt';
		}
	}

	function confirmDelete(e: Event) {
		if (!confirm('Möchtest du diesen Ansatz samt allen Notizen wirklich löschen?')) {
			e.preventDefault();
		}
	}
</script>

<div class="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8">
	<!-- Header -->
	<div class="flex items-center justify-between">
		<div class="flex items-center gap-3">
			<a href={resolve('/batches')} class="btn btn-circle btn-ghost">
				<ArrowLeft class="h-5 w-5" />
			</a>
			<div>
				<h1 class="flex items-center gap-2 text-3xl font-bold">
					{data.batch.name}
					<span class="badge badge-lg font-semibold badge-secondary"
						>{stateName(data.batch.state)}</span
					>
				</h1>
				<p class="text-base-content/60">Rezept: {data.batch.recipeName || 'Kein Rezept'}</p>
			</div>
		</div>

		<!-- Action/Status Update Button -->
		<div class="flex gap-2">
			<form method="POST" action="?/delete" use:enhance onsubmit={confirmDelete}>
				<button type="submit" class="btn btn-outline btn-error max-sm:btn-sm">
					<Trash2 class="h-5 w-5 sm:mr-2" /> <span class="hidden sm:inline">Löschen</span>
				</button>
			</form>

			{#if data.batch.state === BatchState.FERMENTING}
				<button
					class="btn btn-info max-sm:btn-sm"
					onclick={() =>
						(document.getElementById('modal_transfer') as HTMLDialogElement).showModal()}
				>
					<History class="h-5 w-5 sm:mr-2" />
					<span class="hidden sm:inline">Abziehen & In Keller</span>
				</button>
			{:else if data.batch.state === BatchState.AGING_CELLAR}
				<button
					class="btn btn-success max-sm:btn-sm"
					onclick={() => (document.getElementById('modal_bottle') as HTMLDialogElement).showModal()}
				>
					In Flaschen abfüllen
				</button>
			{/if}
		</div>
	</div>

	{#if form?.error}
		<div class="mb-4 alert rounded-box alert-error shadow-sm">
			<span>{form.error}</span>
		</div>
	{/if}

	<!-- Info Banner -->
	<div class="rounded-xl border border-base-300 bg-base-200 p-5">
		<p class="mb-2 text-sm font-semibold text-base-content/50 uppercase">Beschreibung</p>
		<p>{data.batch.description || 'Keine Beschreibung'}</p>
		<div class="mt-4 flex gap-6 text-sm text-base-content/70">
			<span class="flex items-center gap-1"
				><Clock class="h-4 w-4" /> Start: {formatDate(data.batch.startDate)}</span
			>
			{#if data.batch.endDate}
				<span class="flex items-center gap-1"
					><Clock class="h-4 w-4" /> Ende: {formatDate(data.batch.endDate)}</span
				>
			{/if}
			{#if data.batch.vesselName}
				<span class="flex items-center gap-1"
					><History class="h-4 w-4" /> Gefäss: {data.batch.vesselName}</span
				>
			{/if}
		</div>
	</div>

	<!-- Grid for Notes and Journey -->
	<div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
		<!-- Left: Notes -->
		<div class="space-y-6 lg:col-span-2">
			<!-- Add Note Form -->
			<div class="rounded-xl border border-base-300 bg-base-100 p-4 shadow-sm">
				<h2 class="mb-3 flex items-center gap-2 text-lg font-bold">
					<PlusSquare class="h-5 w-5 text-primary" />
					Neue Notiz hinzufügen
				</h2>
				<form
					method="POST"
					action="?/addNote"
					use:enhance={() => {
						return async ({ update }) => {
							noteHtml = ''; // reset editor
							await update();
						};
					}}
				>
					<div class="mb-4 flex flex-col gap-4 sm:flex-row">
						<div class="form-control w-full">
							<label for="" class="label py-1"
								><span class="label-text text-xs font-bold text-base-content/60 uppercase"
									>Alkohol (%)</span
								></label
							>
							<input
								id="alcohol"
								type="number"
								step="0.1"
								name="alcohol"
								class="input-bordered input input-sm w-full font-mono"
								placeholder="z.B. 12.5"
							/>
						</div>
						<div class="form-control w-full">
							<label for="acidity" class="label py-1"
								><span class="label-text text-xs font-bold text-base-content/60 uppercase"
									>Säure (g/L)</span
								></label
							>
							<input
								type="number"
								step="0.1"
								name="acidity"
								class="input-bordered input input-sm w-full font-mono"
								placeholder="z.B. 5.5"
							/>
						</div>
					</div>

					<!-- Hidden input to transport Quill HTML content -->
					<input type="hidden" name="note" value={noteHtml} />
					<QuillEditor bind:content={noteHtml} />
					<div class="mt-3 flex justify-end">
						<button type="submit" class="btn btn-sm btn-primary"> Notiz / Werte speichern </button>
					</div>
				</form>
			</div>

			<!-- Notes List -->
			<div class="space-y-4">
				<h3 class="mb-2 flex items-center gap-2 text-lg font-bold">
					<Clock class="h-5 w-5 text-base-content/60" />
					Logbuch & Messungen
				</h3>
				{#if data.notes.length === 0}
					<div
						class="rounded-xl border-2 border-dashed border-base-300 p-6 text-center text-sm text-base-content/50 italic"
					>
						Noch keine Einträge vorhanden.
					</div>
				{/if}
				{#each data.notes as note (note.id)}
					<div class="chat-start mb-4 chat">
						<div class="chat-header mb-1 text-xs opacity-50">
							{formatDate(note.date)}
						</div>
						<!-- Render raw HTML from WYSIWYG safely (only users of the app create this) -->
						<div
							class="prose-sm chat-bubble prose max-w-full border border-base-300 bg-base-200 text-base-content before:hidden"
						>
							{#if note.alcohol || note.acidity}
								<div class="mb-2 flex flex-wrap gap-2 border-b border-base-300 pb-2">
									{#if note.alcohol}
										<div class="badge badge-outline badge-md badge-error">
											Alkohol: <strong class="ml-1">{note.alcohol}%</strong>
										</div>
									{/if}
									{#if note.acidity}
										<div class="badge badge-outline badge-md badge-warning">
											Säure: <strong class="ml-1">{note.acidity} g/L</strong>
										</div>
									{/if}
								</div>
							{/if}
							{#if note.note && note.note !== '<p><br></p>'}
								{@html note.note}
							{/if}
						</div>
					</div>
				{/each}
			</div>
		</div>

		<!-- Right: History / Transfers -->
		<div class="space-y-4">
			<h3 class="mb-2 text-lg font-bold">Verlauf (Transfers)</h3>
			{#if data.transfers.length === 0}
				<div class="alert py-2 text-sm alert-info shadow-sm">Keine Transfers aufgezeichnet.</div>
			{/if}

			<ul class="steps steps-vertical w-full">
				<li class="step step-secondary">
					<div class="w-full pl-4 text-left">
						<div class="font-bold">Geplant / Gestartet</div>
						<div class="text-xs opacity-50">{formatDate(data.batch.startDate)}</div>
					</div>
				</li>
				{#each data.transfers as t (t.id)}
					<li class="step step-info">
						<div class="w-full pl-4 text-left">
							<div class="font-bold">
								Von {stateName(t.fromState)} zu {stateName(t.toState)}
							</div>
							<div class="text-xs opacity-50">{formatDate(t.date)}</div>
						</div>
					</li>
				{/each}
				{#if data.batch.state === BatchState.BOTTLED || data.batch.state === BatchState.CANCELED}
					<li class="step step-success">
						<div class="w-full pl-4 text-left">
							<div class="font-bold">Abgeschlossen</div>
						</div>
					</li>
				{/if}
			</ul>
		</div>
	</div>
</div>

<!-- Modal: Abziehen / In Keller -->
<dialog id="modal_transfer" class="modal">
	<div class="modal-box">
		<h3 class="mb-4 text-lg font-bold">Ansatz abziehen & in den Keller</h3>
		<p class="py-2 text-sm text-base-content/70">
			Der Ansatz wird von "Gärung" auf "Keller / Alterung" umgestellt. Du kannst optional eintragen,
			in welchen Ballon er abgezogen wurde.
		</p>

		<form
			method="POST"
			action="?/transferBatch"
			use:enhance={() => {
				return async ({ update }) => {
					(document.getElementById('modal_transfer') as HTMLDialogElement).close();
					await update();
				};
			}}
		>
			<input type="hidden" name="nextState" value={BatchState.AGING_CELLAR} />
			<div class="form-control mb-4">
				<label for="vesselId" class="label"
					><span class="label-text">Neues Gärgefäss/Behälter</span></label
				>
				<select name="vesselId" id="vesselId" class="select-bordered select w-full">
					<option value="">-- Im aktuellen Gefäss belassen --</option>
					<option value="freitext">-- Anderes / Freitext --</option>
					{#each data.vessels as vessel (vessel.id)}
						<option value={vessel.id}>
							{vessel.name} ({vessel.volume}L, {vessel.material})
						</option>
					{/each}
				</select>
			</div>
			<div class="form-control mb-4">
				<label for="containerName" class="label">
					<span class="label-text">Freitext-Behälter (falls oben "Anderes" gewählt)</span>
				</label>
				<input
					type="text"
					name="containerName"
					id="containerName"
					class="input-bordered input"
					placeholder="z.B. 10L Glasballon #3"
				/>
			</div>

			<div class="modal-action">
				<button
					type="button"
					class="btn"
					onclick={() => (document.getElementById('modal_transfer') as HTMLDialogElement).close()}
					>Abbrechen</button
				>
				<button type="submit" class="btn btn-info">Transfer speichern</button>
			</div>
		</form>
	</div>
	<form method="dialog" class="modal-backdrop">
		<button>close</button>
	</form>
</dialog>

<!-- Modal: Abfüllen -->
<dialog id="modal_bottle" class="modal">
	<div class="modal-box">
		<h3 class="mb-4 text-lg font-bold">Ansatz abfüllen</h3>
		<p class="py-2 text-sm text-base-content/70">
			Der Ansatz wird als "Abgefüllt" markiert. Wähle die Flaschen aus dem Lager aus, die direkt
			gefüllt werden:
		</p>

		<form
			method="POST"
			action="?/bottleBatch"
			use:enhance={() => {
				return async ({ update }) => {
					(document.getElementById('modal_bottle') as HTMLDialogElement).close();
					await update();
				};
			}}
		>
			<div
				class="mb-4 max-h-60 overflow-y-auto rounded-lg border border-base-200 bg-base-200/30 p-2"
			>
				{#if data.emptyBottles.length === 0}
					<p class="p-4 text-sm text-base-content/60 italic">
						Keine leeren Flaschen im Lager gefunden. Du kannst sie später einzeln erfassen.
					</p>
				{:else}
					<div class="space-y-2">
						{#each data.emptyBottles as bottle (bottle.id)}
							<label
								class="label cursor-pointer justify-start gap-3 rounded-lg p-2 hover:bg-base-200"
							>
								<input
									type="checkbox"
									name="bottleIds"
									value={bottle.id}
									class="checkbox checkbox-sm checkbox-success"
								/>
								<span class="label-text">
									<strong class="text-sm">{bottle.name}</strong>
									<span class="block font-mono text-xs opacity-60"
										>{bottle.barcode} / {bottle.volume} ml</span
									>
								</span>
							</label>
						{/each}
					</div>
				{/if}
			</div>

			<div class="form-control mb-4">
				<label for="containerName" class="label"
					><span class="label-text">Zusätzliche Notizlabelhälter</span></label
				>
				<input
					type="text"
					name="containerName"
					id="containerName"
					class="input-bordered input input-sm w-full"
					placeholder="z.B. 2 Testflaschen nicht gescannt"
				/>
			</div>

			<div class="modal-action">
				<button
					type="button"
					class="btn"
					onclick={() => (document.getElementById('modal_bottle') as HTMLDialogElement).close()}
					>Abbrechen</button
				>
				<button type="submit" class="btn btn-success">Abfüllen abschließen</button>
			</div>
		</form>
	</div>
	<form method="dialog" class="modal-backdrop">
		<button>close</button>
	</form>
</dialog>
