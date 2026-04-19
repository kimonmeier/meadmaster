<script lang="ts">
	import type { PageData } from './$types';
	import { BookPlus, ChefHat, Info } from 'lucide-svelte';

	let { data }: { data: PageData } = $props();
</script>

<div class="mx-auto flex w-full max-w-6xl grow flex-col px-4 py-8">
	<div class="mb-8 flex items-center justify-between">
		<h1 class="flex items-center gap-3 text-4xl font-bold">
			<ChefHat class="h-10 w-10 text-primary" strokeWidth={2} />
			Rezepte
		</h1>
		<a href="/recipes/new" class="btn btn-primary">
			<BookPlus class="mr-2 h-5 w-5" />
			Neues Rezept
		</a>
	</div>

	{#if data.recipes.length === 0}
		<div class="alert alert-info">
			<Info class="h-6 w-6" />
			<span>Keine Rezepte gefunden. Erstelle dein erstes Met-Rezept!</span>
		</div>
	{:else}
		<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
			{#each data.recipes as r}
				<div class="card border border-base-300 bg-base-100 shadow-xl">
					<div class="card-body">
						<h2 class="mb-2 card-title text-xl">{r.name}</h2>
						<p class="mb-4 line-clamp-3 text-base-content/70">
							{r.description || 'Keine Beschreibung vorhanden'}
						</p>
						<div class="mt-auto card-actions justify-end">
							<a href={`/recipes/${r.id}`} class="btn btn-outline btn-sm">Ansehen</a>
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
