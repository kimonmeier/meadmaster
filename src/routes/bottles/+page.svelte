<script lang="ts">
	import type { PageData } from './$types';
	import { Wine, QrCode, Plus } from 'lucide-svelte';
	import { BottleMovement } from '$lib/shared/enums/BottleMovement';

	let { data }: { data: PageData } = $props();

	function getStatusName(status: BottleMovement | undefined | null) {
		if (status === undefined || status === null) return 'Neu / Unbekannt';
		switch (status) {
			case BottleMovement.BOUGHT:
				return 'Gekauft (Leer)';
			case BottleMovement.BROKEN:
				return 'Kaputt';
			case BottleMovement.BOTTLED:
				return 'Abgefüllt (Lager)';
			case BottleMovement.DRUNK:
				return 'Getrunken';
			case BottleMovement.GIVE_AWAY:
				return 'Verschenkt';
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

<div class="mx-auto flex w-full max-w-6xl grow flex-col px-4 py-8">
	<div class="mb-8 flex items-center justify-between">
		<h1 class="flex items-center gap-3 text-4xl font-bold">
			<Wine class="h-10 w-10 text-success" strokeWidth={2} />
			Flaschen-Lager
		</h1>
		<div class="flex gap-2">
			<a href="/bottles/scan" class="btn btn-outline btn-success">
				<QrCode class="mr-2 h-5 w-5" />
				Scannen
			</a>
			<a href="/bottles/new" class="btn btn-success">
				<Plus class="mr-2 h-5 w-5" />
				Flasche
			</a>
		</div>
	</div>

	<div class="grid grid-cols-1 gap-6 md:grid-cols-3">
		{#each data.bottles as bottle}
			<div class="card border border-base-300 bg-base-100 shadow-xl">
				<div class="card-body">
					<div class="flex items-start justify-between">
						<h2 class="mb-1 card-title text-xl">{bottle.name}</h2>
						<span
							class="badge {isAvailable(bottle.latestStatus?.movement)
								? 'badge-success'
								: 'badge-neutral'}"
						>
							{getStatusName(bottle.latestStatus?.movement)}
						</span>
					</div>

					<p class="mb-3 font-mono text-xs text-base-content/50 uppercase">
						Barcode: {bottle.barcode}
					</p>

					<div class="mt-auto space-y-1 text-sm">
						<p><strong>Volumen:</strong> {bottle.volume} ml</p>
						{#if bottle.latestStatus?.batchName}
							<p><strong>Ansatz:</strong> {bottle.latestStatus.batchName}</p>
						{/if}
						{#if bottle.latestStatus?.personName}
							<p><strong>Person:</strong> {bottle.latestStatus.personName}</p>
						{/if}
					</div>

					<div class="mt-4 card-actions justify-end">
						<a href={`/bottles/${bottle.id}`} class="btn w-full btn-outline btn-sm">Details</a>
					</div>
				</div>
			</div>
		{/each}

		{#if data.bottles.length === 0}
			<div
				class="col-span-full rounded-xl border-2 border-dashed border-base-300 p-12 text-center text-base-content/60"
			>
				<Wine class="mx-auto mb-4 h-12 w-12 opacity-50" />
				<p>Keine Flaschen im Lager. Registriere deine erste Flasche!</p>
			</div>
		{/if}
	</div>
</div>
