<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { Book, FlaskConical, Users, Wine } from 'lucide-svelte';
</script>

<div class="px-4 py-12 flex grow flex-col">
	<div class="max-w-6xl w-full mx-auto">
		<div class="mb-12 text-center">
			<h1 class="mb-4 text-6xl font-bold">
				<span class="text-yellow-500">Mead</span>Master
			</h1>
			<p class="text-lg text-base-content/70">Verwalte deine Rezepte, Ansätze, Kontakte und Flaschenbestände</p>
		</div>

		<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
			<a class="block" href="/recipes">
				<div class="card bg-base-100 shadow-xl hover:-translate-y-1 transition-transform cursor-pointer h-full border border-base-300">
					<div class="card-body flex flex-col items-center text-center">
						<div class="rounded-lg bg-primary/20 p-6 mb-4">
							<Book class="w-12 h-12 text-primary" strokeWidth={1.5} />
						</div>
						<h2 class="card-title text-2xl mb-2">Rezepte</h2>
						<p class="text-base-content/70 flex-grow">Verwaltung deiner Met-Rezepte und Zutaten</p>
					</div>
				</div>
			</a>

			<a class="block" href="/batches">
				<div class="card bg-base-100 shadow-xl hover:-translate-y-1 transition-transform cursor-pointer h-full border border-base-300">
					<div class="card-body flex flex-col items-center text-center">
						<div class="rounded-lg bg-secondary/20 p-6 mb-4">
							<FlaskConical class="w-12 h-12 text-secondary" strokeWidth={1.5} />
						</div>
						<h2 class="card-title text-2xl mb-2">Ansätze Tracker</h2>
						<p class="text-base-content/70 flex-grow">Live-Tracking, Alterung und Notizen deiner Ansätze</p>
					</div>
				</div>
			</a>

			<a class="block" href="/contacts">
				<div class="card bg-base-100 shadow-xl hover:-translate-y-1 transition-transform cursor-pointer h-full border border-base-300">
					<div class="card-body flex flex-col items-center text-center">
						<div class="rounded-lg bg-accent/20 p-6 mb-4">
							<Users class="w-12 h-12 text-accent" strokeWidth={1.5} />
						</div>
						<h2 class="card-title text-2xl mb-2">Kontakte & Wünsche</h2>
						<p class="text-base-content/70 flex-grow">Verwaltung von Personen, Adressen und Met-Wünschen</p>
					</div>
				</div>
			</a>

			<a class="block" href="/bottles">
				<div class="card bg-base-100 shadow-xl hover:-translate-y-1 transition-transform cursor-pointer h-full border border-base-300">
					<div class="card-body flex flex-col items-center text-center">
						<div class="rounded-lg bg-success/20 p-6 mb-4">
							<Wine class="w-12 h-12 text-success" strokeWidth={1.5} />
						</div>
						<h2 class="card-title text-2xl mb-2">Flaschen-Lager</h2>
						<p class="text-base-content/70 flex-grow">Flaschen-Tracking und Scanner</p>
					</div>
				</div>
			</a>
		</div>
	</div>
</div>