<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import { ArrowLeft, ChefHat, BookOpen, Scaling, Trash2 } from 'lucide-svelte';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	function confirmDelete(e: Event) {
		if (!confirm('Bist du sicher, dass du dieses Rezept unwiderruflich löschen möchtest?')) {
			e.preventDefault();
		}
	}
</script>

<div class="mx-auto max-w-4xl px-4 py-8">
	<div class="mb-6 flex items-center justify-between">
		<h1 class="flex items-center gap-3 text-3xl font-bold">
			<ChefHat class="h-8 w-8 text-primary" strokeWidth={2} />
			{data.recipe.name}
		</h1>
		<div class="flex gap-2">
			<form method="POST" action="?/delete" use:enhance onsubmit={confirmDelete}>
				<button type="submit" class="btn btn-outline btn-sm btn-error">
					<Trash2 class="mr-2 h-4 w-4" /> Löschen
				</button>
			</form>
			<a href={resolve('/recipes')} class="btn bg-base-200 btn-ghost btn-sm">
				<ArrowLeft class="mr-2 h-4 w-4" /> Zurück
			</a>
		</div>
	</div>

	{#if form?.error}
		<div class="mb-6 alert rounded-box alert-error shadow-sm">
			<span>{form.error}</span>
		</div>
	{/if}

	<div class="rounded-box border border-base-300 bg-base-100 p-6 shadow-xl">
		<!-- Summary -->
		{#if data.recipe.description}
			<div class="mb-6 border-b border-base-200 pb-6">
				<h2 class="mb-2 flex items-center gap-2 text-lg font-semibold">Beschreibung</h2>
				<p class="text-base-content/80">{data.recipe.description}</p>
			</div>
		{/if}

		<div class="grid grid-cols-1 gap-8 md:grid-cols-3">
			<!-- Ingredients -->
			<div class="border-r border-base-200 pr-0 md:col-span-1 md:pr-4">
				<h2 class="mb-4 flex items-center justify-between text-xl font-semibold text-secondary">
					<span class="flex items-center gap-2">
						<Scaling class="h-5 w-5 shrink-0" />
						Zutaten
					</span>
				</h2>

				{#if data.ingredients.length === 0}
					<p class="text-sm text-base-content/50 italic">Keine Zutaten hinterlegt.</p>
				{:else}
					<ul class="space-y-2 text-sm">
						{#each data.ingredients as ing (ing.id)}
							<li
								class="group flex items-baseline justify-between rounded border-b border-base-200/50 px-1 py-1 last:border-0 hover:bg-base-200/30"
							>
								<span>{ing.ingredient}</span>
								<span
									class="ml-2 rounded bg-base-200 px-2 py-0.5 font-mono text-xs whitespace-nowrap"
								>
									<strong class="text-secondary">{ing.quantity}</strong>
									{ing.unit}
								</span>
							</li>
						{/each}
					</ul>
				{/if}
			</div>

			<!-- Instructions -->
			<div class="md:col-span-2">
				<h2 class="mb-4 flex items-center gap-2 text-xl font-semibold text-primary">
					<BookOpen class="h-5 w-5" />
					Zubereitung
				</h2>

				<div
					class="prose-sm md:prose-base prose max-w-none rounded-lg bg-base-200/30 p-4 font-serif leading-relaxed text-base-content/90"
				>
					{#each data.recipe.instructions.split('\n') as line (line)}
						{#if line.trim()}
							<p>{line}</p>
						{/if}
					{/each}
				</div>
			</div>
		</div>
	</div>
</div>
