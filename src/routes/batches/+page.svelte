<script lang="ts">
	import type { PageData } from './$types';
	import { FlaskConical, Plus } from 'lucide-svelte';
	import { BatchState } from '$lib/shared/enums/BatchState';
	import { resolve } from '$app/paths';

	let { data }: { data: PageData } = $props();

	// Helper to group batches by state
	const planned = $derived(data.batches.filter((b) => b.state === BatchState.PLANNED));
	const fermenting = $derived(data.batches.filter((b) => b.state === BatchState.FERMENTING));
	const aging = $derived(data.batches.filter((b) => b.state === BatchState.AGING_CELLAR));
	const completed = $derived(
		data.batches.filter((b) => b.state === BatchState.BOTTLED || b.state === BatchState.CANCELED)
	);

	function formatDate(ts: number) {
		return new Date(ts).toLocaleDateString('de-DE');
	}
</script>

<div class="mx-auto flex w-full max-w-7xl grow flex-col px-4 py-8">
	<div class="mb-8 flex items-center justify-between">
		<h1 class="flex items-center gap-3 text-4xl font-bold">
			<FlaskConical class="h-10 w-10 text-secondary" strokeWidth={2} />
			Ansätze Tracker
		</h1>
		<a href={resolve('/batches/new')} class="btn btn-secondary">
			<Plus class="mr-2 h-5 w-5" />
			Neuer Ansatz
		</a>
	</div>

	<!-- Kanban Board -->
	<div class="grid grid-cols-1 items-start gap-6 md:grid-cols-4">
		<!-- Spalte 1: Geplant -->
		<div class="min-h-75 rounded-xl border border-base-300 bg-base-200/50 p-4">
			<h2 class="mb-4 flex items-center gap-2 text-lg font-bold">
				<span class="h-3 w-3 rounded-full bg-neutral"></span> Geplant ({planned.length})
			</h2>
			<div class="space-y-3">
				{#each planned as b (b.id)}
					<a
						href={resolve(`/batches/${b.id}`)}
						class="card block border border-base-300 bg-base-100 shadow-sm transition-shadow hover:shadow-md"
					>
						<div class="card-body p-4">
							<h3 class="text-lg leading-tight font-semibold">{b.name}</h3>
							<p class="text-sm text-base-content/70">
								{b.recipeName || 'Kein Rezept'}{#if b.vesselName}
									• {b.vesselName}{/if}
							</p>
							<div class="mt-2 text-xs text-base-content/50">
								Erstellt: {formatDate(b.startDate)}
							</div>
						</div>
					</a>
				{/each}
			</div>
		</div>

		<!-- Spalte 2: Gärung -->
		<div class="min-h-75 rounded-xl border border-base-300 bg-base-200/50 p-4">
			<h2 class="mb-4 flex items-center gap-2 text-lg font-bold">
				<span class="h-3 w-3 rounded-full bg-warning"></span> Gärung ({fermenting.length})
			</h2>
			<div class="space-y-3">
				{#each fermenting as b (b.id)}
					<a
						href={resolve(`/batches/${b.id}`)}
						class="card block border border-l-4 border-base-300 border-l-warning bg-base-100 shadow-sm transition-shadow hover:shadow-md"
					>
						<div class="card-body p-4">
							<h3 class="text-lg leading-tight font-semibold">{b.name}</h3>
							<p class="text-sm text-base-content/70">
								{b.recipeName || 'Kein Rezept'}{#if b.vesselName}<br />Gefäss: {b.vesselName}{/if}
							</p>
							<div class="mt-2 text-xs text-base-content/50">Start: {formatDate(b.startDate)}</div>
						</div>
					</a>
				{/each}
			</div>
		</div>

		<!-- Spalte 3: Keller / Alterung -->
		<div class="min-h-75 rounded-xl border border-base-300 bg-base-200/50 p-4">
			<h2 class="mb-4 flex items-center gap-2 text-lg font-bold">
				<span class="h-3 w-3 rounded-full bg-info"></span> Keller/Alterung ({aging.length})
			</h2>
			<div class="space-y-3">
				{#each aging as b (b.id)}
					<a
						href={resolve(`/batches/${b.id}`)}
						class="card block border border-l-4 border-base-300 border-l-info bg-base-100 shadow-sm transition-shadow hover:shadow-md"
					>
						<div class="card-body p-4">
							<h3 class="text-lg leading-tight font-semibold">{b.name}</h3>
							<p class="text-sm text-base-content/70">{b.recipeName || 'Kein Rezept'}</p>
							<div class="mt-2 text-xs text-base-content/50">Seit: {formatDate(b.startDate)}</div>
						</div>
					</a>
				{/each}
			</div>
		</div>

		<!-- Spalte 4: Abgeschlossen -->
		<div class="min-h-75 rounded-xl border border-base-300 bg-base-200/50 p-4">
			<h2 class="mb-4 flex items-center gap-2 text-lg font-bold">
				<span class="h-3 w-3 rounded-full bg-success"></span> Abgeschlossen ({completed.length})
			</h2>
			<div class="space-y-3">
				{#each completed as b (b.id)}
					<a
						href={resolve(`/batches/${b.id}`)}
						class="card block border border-l-4 border-base-300 border-l-success bg-base-100 opacity-75 shadow-sm transition-shadow hover:opacity-100 hover:shadow-md"
					>
						<div class="card-body p-4">
							<h3 class="text-lg leading-tight font-semibold">{b.name}</h3>
							<p class="text-sm text-base-content/70">{b.recipeName || 'Kein Rezept'}</p>
							<div class="mt-2 text-xs text-base-content/50">Ende: {formatDate(b.startDate)}</div>
						</div>
					</a>
				{/each}
			</div>
		</div>
	</div>
</div>
