<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import { ArrowLeft, Save, ArrowRightLeft, Wine, Clock, History, Trash2 } from 'lucide-svelte';
	import { enhance } from '$app/forms';
	import { BottleMovement } from '$lib/shared/enums/BottleMovement';
	import { resolve } from '$app/paths';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	// Standardmäßig aktuelles Datum zur Vorauswahl im Formular
	const todayDate = new Date().toISOString().slice(0, 10);

	// Letzter/aktueller Status der Flasche
	let currentStatusLine = $derived(data.movements.length > 0 ? data.movements[0] : null);

	// Dropdown-Sichtbarkeiten steuern basierend auf Bewegungstyp
	let selectedMovement = $state<BottleMovement | null>();

	function getFormattedDate(time: number | null | undefined) {
		if (!time) return 'Unbekannt';
		return new Intl.DateTimeFormat('de-DE', {
			day: '2-digit',
			month: '2-digit',
			year: 'numeric'
		}).format(new Date(time));
	}

	function confirmDelete(e: Event) {
		if (!confirm('Möchtest du diese Flasche samt ihrer Historie wirklich löschen?')) {
			e.preventDefault();
		}
	}

	function getStatusName(status: BottleMovement | undefined | null) {
		if (!status) {
			return 'Neu / Unbekannt';
		}
		switch (status) {
			case BottleMovement.BOUGHT:
				return 'Erworben / Gekauft (Leer)';
			case BottleMovement.BROKEN:
				return 'Kaputt gegangen / Entsorgt';
			case BottleMovement.BOTTLED:
				return 'Abgefüllt (Voll)';
			case BottleMovement.DRUNK:
				return 'Getrunken (Wieder Leer)';
			case BottleMovement.GIVE_AWAY:
				return 'Verschenkt / Weggegeben';
			case BottleMovement.GOT_BACK:
				return 'Zurückbekommen (Leer)';
			case BottleMovement.OTHER:
				return 'Sonstiges';
		}
		return 'Unbekannt';
	}

	function isAvailable(status: BottleMovement | undefined | null) {
		return (
			status === BottleMovement.BOUGHT ||
			status === BottleMovement.BOTTLED ||
			status === BottleMovement.GOT_BACK
		);
	}
</script>

<div class="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 md:flex-row">
	<!-- Linke Spalte: Details & Historie -->
	<div class="grow space-y-6">
		<div class="mb-4 flex w-full items-center justify-between">
			<div class="flex items-center gap-3">
				<a href={resolve('/bottles')} class="btn btn-circle btn-ghost">
					<ArrowLeft class="h-5 w-5" />
				</a>
				<h1 class="flex items-center gap-2 text-3xl font-bold">
					<Wine class="h-8 w-8 text-success" strokeWidth={2} />
					{data.bottle.name}
				</h1>
			</div>

			<div class="flex gap-2">
				<form method="POST" action="?/delete" use:enhance onsubmit={confirmDelete}>
					<button type="submit" class="btn btn-outline btn-error max-sm:btn-sm">
						<Trash2 class="h-5 w-5 sm:mr-2" /> <span class="hidden sm:inline">Löschen</span>
					</button>
				</form>
			</div>
		</div>

		<div
			class="relative overflow-hidden rounded-box border border-base-300 bg-base-100 p-6 shadow-xl"
		>
			<div class="absolute top-0 right-0 p-4">
				<span
					class="badge badge-lg {isAvailable(currentStatusLine?.movement)
						? 'badge-success'
						: 'badge-neutral'}"
				>
					{getStatusName(currentStatusLine?.movement)}
				</span>
			</div>

			<div class="mt-6 max-w-lg space-y-3">
				<div class="flex justify-between border-b border-base-200 pb-2">
					<span class="font-semibold text-base-content/70">Barcode</span>
					<span class="font-mono">{data.bottle.barcode}</span>
				</div>
				<div class="flex justify-between border-b border-base-200 pb-2">
					<span class="font-semibold text-base-content/70">Volumen</span>
					<span>{data.bottle.volume} ml</span>
				</div>
				{#if data.bottle.description}
					<div class="pt-2 text-sm text-base-content/80">
						{data.bottle.description}
					</div>
				{/if}
			</div>
		</div>

		<!-- Historie Ansicht -->
		<div>
			<h2 class="mt-8 mb-4 flex items-center gap-2 text-2xl font-bold">
				<History class="h-6 w-6 text-primary" />
				Aktionen & Historie
			</h2>

			<ul class="steps steps-vertical w-full">
				{#each data.movements as movement (movement.id)}
					<li class="step step-primary w-full text-left">
						<div
							class="mb-4 ml-4 flex w-full flex-col items-start rounded-xl border border-base-200 bg-base-100 p-4 shadow-sm"
						>
							<div class="mb-1 flex w-full items-center justify-between">
								<span class="text-lg font-bold">{getStatusName(movement.movement)}</span>
								<div class="flex items-center gap-1 font-mono text-xs text-base-content/60">
									<Clock class="h-3 w-3" />
									{getFormattedDate(movement.date)}
								</div>
							</div>

							{#if movement.batchName}
								<div class="mt-1 badge badge-outline badge-sm badge-primary">
									Ansatz: {movement.batchName}
								</div>
							{/if}
							{#if movement.personName}
								<div class="mt-1 badge badge-outline badge-sm badge-secondary">
									Person: {movement.personName}
								</div>
							{/if}
							{#if movement.note}
								<p class="mt-2 w-full rounded-lg bg-base-200/50 p-2 text-sm">{movement.note}</p>
							{/if}
						</div>
					</li>
				{/each}
				{#if data.movements.length === 0}
					<div
						class="rounded-xl border-2 border-dashed border-base-300 p-8 text-center text-base-content/50"
					>
						Keine Historien-Einträge vorhanden.
					</div>
				{/if}
			</ul>
		</div>
	</div>

	<!-- Rechte Spalte: Aktion hinzufügen -->
	<div class="w-full shrink-0 md:w-96">
		<div class="sticky top-6">
			<h2 class="mb-4 flex items-center gap-2 text-xl font-bold">
				<ArrowRightLeft class="h-5 w-5 text-warning" />
				Vorgang buchen
			</h2>

			<form
				method="POST"
				action="?/addMovement"
				use:enhance
				class="rounded-box border border-base-300 bg-base-100 p-6 shadow-xl"
			>
				{#if form?.error}
					<div class="mb-4 alert rounded-lg p-3 text-sm alert-error">{form.error}</div>
				{/if}

				<div class="form-control mb-4">
					<label for="date" class="label"
						><span class="label-text font-semibold">Ausgelesen / Gescannt am</span>
					</label>
					<input
						type="date"
						name="date"
						value={todayDate}
						required
						class="input-bordered input input-sm w-full"
					/>
				</div>

				<div class="form-control mb-4">
					<label for="movement" class="label"
						><span class="label-text font-semibold">Was hast du mit der Flasche gemacht? *</span
						></label
					>
					<select
						name="movement"
						bind:value={selectedMovement}
						required
						class="select-bordered select w-full"
					>
						<option value="" disabled selected>Bitte wählen</option>
						<option value={BottleMovement.BOTTLED}>Gefüllt / Abgefüllt</option>
						<option value={BottleMovement.DRUNK}>Getrunken (Leer trinken lassen)</option>
						<option value={BottleMovement.GIVE_AWAY}>Verschenkt / Weitergegeben</option>
						<option value={BottleMovement.GOT_BACK}>Zurückbekommen (Leergut)</option>
						<option value={BottleMovement.BROKEN}>Kaputt gegangen / Defekt</option>
						<option value={BottleMovement.OTHER}>Sonstiges (Lager Korrektur)</option>
					</select>
				</div>

				{#if selectedMovement === BottleMovement.BOTTLED}
					<div class="form-control animate-in fade-in zoom-in mb-4 duration-200">
						<label for="batchId" class="label"
							><span class="label-text font-semibold text-primary">Aus welchem Ansatz? *</span
							></label
						>
						<select
							name="batchId"
							id="batchId"
							required
							class="select-bordered select w-full select-primary"
						>
							<option value="" disabled selected>Ansatz wählen</option>
							{#each data.allBatches as batch (batch.id)}
								<option value={batch.id}>{batch.name}</option>
							{/each}
						</select>
					</div>
				{/if}

				{#if selectedMovement === BottleMovement.GIVE_AWAY}
					<div class="form-control animate-in fade-in zoom-in mb-4 duration-200">
						<label for="personId" class="label"
							><span class="label-text font-semibold text-secondary">An wen verschenkt? *</span
							></label
						>
						<select
							name="personId"
							id="personId"
							required
							class="select-bordered select w-full select-secondary"
						>
							<option value="" disabled selected>Person wählen</option>
							{#each data.allPersons as person (person.id)}
								<option value={person.id}>{person.name}</option>
							{/each}
						</select>
					</div>
				{/if}

				<div class="form-control mt-2 mb-6">
					<label for="note" class="label"
						><span class="label-text font-semibold">Zusätzliche Notiz</span></label
					>
					<textarea
						name="note"
						id="note"
						class="textarea-bordered textarea h-20 w-full text-sm"
						placeholder="Eindrücke, Bemerkungen..."
					></textarea>
				</div>

				<button type="submit" class="btn w-full btn-warning">
					<Save class="mr-2 h-5 w-5" /> Buchen
				</button>
			</form>
		</div>
	</div>
</div>

<style>
	/* Styling for nested timeline fixes */
	.step-primary:before,
	.step-primary:after {
		background-color: var(--fallback-p, oklch(var(--p) / 1)) !important;
		color: var(--fallback-pc, oklch(var(--pc) / 1)) !important;
	}
</style>
