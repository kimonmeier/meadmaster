<script lang="ts">
	import { ArrowLeft, Save, Wine } from 'lucide-svelte';
	import { enhance } from '$app/forms';
	import { page } from '$app/stores';

	let barcodeParam = $derived($page.url.searchParams.get('barcode') || '');
</script>

<div class="mx-auto max-w-2xl px-4 py-8">
	<div class="mb-6 flex items-center justify-between">
		<h1 class="flex items-center gap-2 text-3xl font-bold">Neue Flasche registrieren</h1>
		<a href="/bottles" class="btn btn-ghost btn-sm">
			<ArrowLeft class="mr-2 h-4 w-4" /> Zurück
		</a>
	</div>

	<form
		method="POST"
		use:enhance
		class="rounded-box border border-base-300 bg-base-100 p-6 shadow-xl"
	>
		<!-- Bottle Details -->
		<div class="mt-2 mb-4 flex items-center gap-2 font-bold">
			<Wine class="h-5 w-5 text-success" /> Flaschendaten
		</div>

		<div class="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
			<div class="form-control">
				<label class="label"><span class="label-text font-semibold">Name / Typ *</span></label>
				<input
					type="text"
					name="name"
					required
					class="input-bordered input w-full"
					placeholder="z.B. Bordeaux Grünglas"
				/>
			</div>

			<div class="form-control">
				<label class="label"><span class="label-text font-semibold">Volumen (ml) *</span></label>
				<input
					type="number"
					name="volume"
					required
					class="input-bordered input w-full"
					placeholder="750"
				/>
			</div>
		</div>

		<div class="form-control mb-6">
			<label class="label"><span class="label-text font-semibold">Barcode / QR-Code *</span></label>
			<p class="mb-2 text-xs text-base-content/60">
				Die einmalige Identifikation auf der Flasche. Du kannst sie per Scanner einlesen oder
				manuell abtippen.
			</p>
			<input
				type="text"
				name="barcode"
				value={barcodeParam}
				required
				class="input-bordered input w-full font-mono uppercase"
				placeholder="FL-0001"
			/>
		</div>

		<div class="form-control mb-6">
			<label class="label"><span class="label-text font-semibold">Zustand / Bemerkung</span></label>
			<textarea
				name="description"
				class="textarea-bordered textarea h-24 w-full"
				placeholder="Kleine Delle am Boden..."
			></textarea>
		</div>

		<!-- Submit -->
		<div class="flex justify-end gap-3">
			<a href="/bottles" class="btn btn-ghost">Abbrechen</a>
			<button type="submit" class="btn btn-success">
				<Save class="mr-2 h-5 w-5" /> Flasche erfassen
			</button>
		</div>
	</form>
</div>
