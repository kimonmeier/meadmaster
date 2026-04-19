<script lang="ts">
	import { ArrowLeft, Save, User, MapPin } from 'lucide-svelte';
	import { enhance } from '$app/forms';
</script>

<div class="mx-auto max-w-2xl px-4 py-8">
	<div class="mb-6 flex items-center justify-between">
		<h1 class="flex items-center gap-2 text-3xl font-bold">Neuen Kontakt anlegen</h1>
		<a href="/contacts" class="btn btn-ghost btn-sm">
			<ArrowLeft class="mr-2 h-4 w-4" /> Zurück
		</a>
	</div>

	<form
		method="POST"
		use:enhance
		class="rounded-box border border-base-300 bg-base-100 p-6 shadow-xl"
	>
		<!-- Person Details -->
		<div class="mt-2 mb-4 flex items-center gap-2 font-bold">
			<User class="h-5 w-5 text-accent" /> Persönliche Daten
		</div>
		<div class="form-control mb-4">
			<label class="label"><span class="label-text font-semibold">Name *</span></label>
			<input
				type="text"
				name="name"
				required
				class="input-bordered input w-full"
				placeholder="z.B. Max Mustermann"
			/>
		</div>

		<div class="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
			<div class="form-control">
				<label class="label"><span class="label-text font-semibold">E-Mail (Optional)</span></label>
				<input
					type="email"
					name="email"
					class="input-bordered input w-full"
					placeholder="max@example.com"
				/>
			</div>
			<div class="form-control">
				<label class="label"
					><span class="label-text font-semibold">Telefonnummer (Optional)</span></label
				>
				<input
					type="tel"
					name="phone"
					class="input-bordered input w-full"
					placeholder="+41 79 123 45 67"
				/>
			</div>
		</div>

		<div class="divider">Adresse (Optional)</div>

		<!-- Address Details -->
		<div class="mt-2 mb-4 flex items-center gap-2 font-bold">
			<MapPin class="h-5 w-5 text-accent" /> Wohnort
		</div>
		<div class="form-control mb-4">
			<label class="label"><span class="label-text font-semibold">Straße & Hausnummer</span></label>
			<input
				type="text"
				name="street"
				class="input-bordered input w-full"
				placeholder="Musterstraße 12"
			/>
		</div>

		<div class="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
			<div class="form-control col-span-1">
				<label class="label"><span class="label-text font-semibold">PLZ</span></label>
				<input
					type="number"
					name="zipCode"
					class="input-bordered input w-full"
					placeholder="3000"
				/>
			</div>
			<div class="form-control col-span-2">
				<label class="label"><span class="label-text font-semibold">Ort</span></label>
				<input type="text" name="city" class="input-bordered input w-full" placeholder="Bern" />
			</div>
		</div>

		<!-- Submit -->
		<div class="flex justify-end gap-3">
			<a href="/contacts" class="btn btn-ghost">Abbrechen</a>
			<button type="submit" class="btn btn-accent">
				<Save class="mr-2 h-5 w-5" /> Kontakt speichern
			</button>
		</div>
	</form>
</div>
