<script lang="ts">
	import type { PageData } from './$types';
	import { Users, UserPlus, Phone, Mail, Gift } from 'lucide-svelte';

	let { data }: { data: PageData } = $props();
</script>

<div class="mx-auto flex w-full max-w-6xl grow flex-col px-4 py-8">
	<div class="mb-8 flex items-center justify-between">
		<h1 class="flex items-center gap-3 text-4xl font-bold">
			<Users class="h-10 w-10 text-accent" strokeWidth={2} />
			Adressbuch
		</h1>
		<a href="/contacts/new" class="btn btn-accent">
			<UserPlus class="mr-2 h-5 w-5" />
			Neuer Kontakt
		</a>
	</div>

	{#if data.contacts.length === 0}
		<div class="alert alert-info">
			<Users class="h-6 w-6" />
			<span>Keine Kontakte gefunden. Erstelle deinen ersten Kontakt!</span>
		</div>
	{:else}
		<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
			{#each data.contacts as contact}
				<div class="card border border-base-300 bg-base-100 shadow-xl">
					<div class="card-body">
						<h2 class="mb-2 card-title flex items-center justify-between text-xl">
							{contact.name}
							{#if contact.wishesCount && contact.wishesCount > 0}
								<div
									class="badge gap-1 badge-accent"
									title={`${contact.wishesCount} offene oder erfüllte Wünsche`}
								>
									<Gift class="h-3 w-3" />
									{contact.wishesCount}
								</div>
							{/if}
						</h2>

						<div class="mt-2 space-y-2 text-sm text-base-content/70">
							{#if contact.phone}
								<div class="flex items-center gap-2">
									<Phone class="h-4 w-4" />
									{contact.phone}
								</div>
							{/if}
							{#if contact.email && !contact.email.includes('no-email')}
								<div class="flex items-center gap-2">
									<Mail class="h-4 w-4" />
									{contact.email}
								</div>
							{/if}
						</div>

						<div class="mt-auto card-actions justify-end pt-4">
							<a href={`/contacts/${contact.id}`} class="btn w-full btn-outline btn-sm"
								>Profil & Wünsche</a
							>
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
