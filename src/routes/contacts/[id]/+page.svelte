<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import { ArrowLeft, User, Phone, Mail, MapPin, Gift, Check, Search, Trash2 } from 'lucide-svelte';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let wishDesc = $state('');

	function confirmDelete(e: Event) {
		if (!confirm('Möchtest du diesen Kontakt und alle Wünsche unwiderruflich löschen?')) {
			e.preventDefault();
		}
	}
</script>

<div class="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8">
	<!-- Header -->
	<div class="flex items-center gap-3">
		<a href={resolve('/contacts')} class="btn btn-circle btn-ghost">
			<ArrowLeft class="h-5 w-5" />
		</a>
		<div class="grow">
			<h1 class="flex items-center gap-2 text-3xl font-bold">
				{data.contact.name}
			</h1>
			<p class="text-base-content/60">Profil und individuelle Met-Wünsche</p>
		</div>
		<form method="POST" action="?/delete" use:enhance onsubmit={confirmDelete}>
			<button type="submit" class="btn btn-outline btn-sm btn-error">
				<Trash2 class="mr-2 h-4 w-4" /> Kontakt löschen
			</button>
		</form>
	</div>

	{#if form?.error}
		<div class="alert rounded-box alert-error shadow-sm">
			<span>{form.error}</span>
		</div>
	{/if}

	<div class="grid grid-cols-1 gap-6 md:grid-cols-3">
		<!-- Left: Profile info -->
		<div class="space-y-6 md:col-span-1">
			<div class="card border border-base-300 bg-base-100 shadow-md">
				<div class="card-body p-5">
					<h2 class="mb-2 card-title flex items-center gap-2 text-lg text-accent">
						<User class="h-5 w-5" /> Kontaktdaten
					</h2>

					<div class="space-y-3 text-sm">
						{#if data.contact.phone}
							<div class="flex items-center gap-3">
								<Phone class="h-4 w-4 text-base-content/50" />
								<span>{data.contact.phone}</span>
							</div>
						{/if}
						{#if data.contact.email && !data.contact.email.includes('no-email')}
							<div class="flex items-center gap-3">
								<Mail class="h-4 w-4 text-base-content/50" />
								<span>{data.contact.email}</span>
							</div>
						{/if}
					</div>

					<h2 class="mt-6 mb-2 card-title flex items-center gap-2 text-lg text-accent">
						<MapPin class="h-5 w-5" /> Adresse
					</h2>

					{#if data.addresses.length > 0}
						<div class="text-sm">
							<p>{data.addresses[0].street}</p>
							<p>{data.addresses[0].zipCode} {data.addresses[0].city}</p>
						</div>
					{:else}
						<p class="text-sm text-base-content/50 italic">Keine Adresse hinterlegt.</p>
					{/if}
				</div>
			</div>
		</div>

		<!-- Right: Wishes tracking -->
		<div class="space-y-6 md:col-span-2">
			<div class="border-opacity-30 card border border-accent bg-base-100 shadow-md">
				<div class="card-body p-6">
					<h2 class="mb-4 card-title flex items-center gap-2">
						<Gift class="h-6 w-6 text-accent" />
						Met Wünsche
					</h2>
					<p class="mb-4 text-sm text-base-content/70">
						Welche Met-Ideen oder Sorten wünscht sich {data.contact.name} in der Zukunft? Und wurden diese
						bereits mit einer Flasche erfüllt?
					</p>

					<!-- Add Wish Form -->
					<form
						action="?/addWish"
						method="POST"
						use:enhance={() => {
							return async ({ update }) => {
								wishDesc = '';
								await update();
							};
						}}
						class="mb-6 flex flex-col gap-2 sm:flex-row"
					>
						<input
							bind:value={wishDesc}
							type="text"
							name="description"
							placeholder="z.B. Ein richtig scharfer Chili-Met..."
							required
							class="input-bordered input grow"
						/>
						<button type="submit" class="btn btn-accent" disabled={!wishDesc.trim()}
							>Hinzuügen</button
						>
					</form>

					<!-- Wishes List -->
					<div class="space-y-4">
						{#if data.wishes.length === 0}
							<div
								class="rounded-xl border-2 border-dashed border-base-300 py-6 text-center text-base-content/50"
							>
								<Search class="mx-auto mb-2 h-8 w-8 opacity-50" />
								<p>Bisher wurden keine Wünsche erfasst.</p>
							</div>
						{/if}

						{#each data.wishes as wish (wish.id)}
							<div
								class="flex items-center justify-between rounded-xl border border-base-300 bg-base-200/50 p-4"
							>
								<div>
									<h3 class="text-base font-medium">{wish.note}</h3>
								</div>
								<form action="?/toggleWish" method="POST" use:enhance>
									<input type="hidden" name="wishId" value={wish.id} />
									<input type="hidden" name="fulfilled" value="true" />
									<button
										type="submit"
										class="btn btn-circle btn-sm btn-success"
										title="Als erfüllt markieren"
									>
										<Check class="h-4 w-4" />
									</button>
								</form>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
