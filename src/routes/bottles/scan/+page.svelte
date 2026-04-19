<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { ArrowLeft, ZoomIn } from 'lucide-svelte';
	import { goto } from '$app/navigation';

	// The html5-qrcode doesn't export a nice default for TS type-checking easily sometimes,
	// but it works at runtime when imported like this.
	import { Html5QrcodeScanner } from 'html5-qrcode';

	let scannerElementId = 'qr-reader';
	let isScanning = $state(false);
	let errorMessage = $state<string | null>(null);
	let scanner: Html5QrcodeScanner | null = null;

	onMount(() => {
		scanner = new Html5QrcodeScanner(
			scannerElementId,
			{
				fps: 10,
				qrbox: { width: 250, height: 250 },
				aspectRatio: 1.0,
				showTorchButtonIfSupported: true
			},
			/* verbose= */ false
		);

		const onScanSuccess = (decodedText: string) => {
			errorMessage = null;
			isScanning = false;
			// Aufräumen des Scanners bei Erfolg
			scanner
				?.clear()
				.then(() => {
					// Umleitung zur Such-URL (könnte eine Detailseite mit Parameter ?barcode=... sein)
					// Da wir hier ein Beispiel bauen, leiten wir direkt dorthin weiter:
					goto(`/bottles/scan/result?barcode=${encodeURIComponent(decodedText)}`);
				})
				.catch((err) => {
					console.error('Failed to clear html5QrcodeScanner. ', err);
				});
		};

		const onScanFailure = (error: any) => {
			// Es gibt viele "Fehler", die eigentlich nur "Kein QR Code im Bild" bedeuten.
			// console.warn(error);
		};

		scanner.render(onScanSuccess, onScanFailure);
		isScanning = true;
	});

	onDestroy(() => {
		if (scanner) {
			scanner.clear().catch(console.error);
		}
	});
</script>

<div class="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-8">
	<div class="mb-8 flex w-full items-center justify-between">
		<h1 class="flex items-center gap-2 text-3xl font-bold">
			<ZoomIn class="h-8 w-8 text-success" strokeWidth={2} />
			Barcode scannen
		</h1>
		<a href="/bottles" class="btn btn-ghost btn-sm">
			<ArrowLeft class="mr-2 h-4 w-4" /> Zurück
		</a>
	</div>

	<p class="mb-6 text-center text-base-content/70">
		Halte die Kamera (Smartphone oder Webcam) auf den Barcode oder QR-Code der Flasche, um deren
		Status zu ändern oder sie zu finden.
	</p>

	<!-- Scanner Container -->
	<div class="w-full rounded-box border border-base-300 bg-base-100 p-4 shadow-xl">
		{#if errorMessage}
			<div class="mb-4 alert alert-error">
				<span>{errorMessage}</span>
			</div>
		{/if}

		<div id={scannerElementId} class="w-full overflow-hidden rounded-lg"></div>
	</div>
</div>

<style>
	/* Some basic styles to fix the html5-qrcode generated UI in DaisyUI context */
	:global(#qr-reader button) {
		background-color: var(--fallback-su, oklch(var(--su) / 1));
		color: white;
		border: none;
		border-radius: 0.5rem;
		padding: 0.5rem 1rem;
		margin: 0.5rem;
		cursor: pointer;
		font-weight: bold;
	}
	:global(#qr-reader select) {
		padding: 0.5rem;
		border-radius: 0.5rem;
		border: 1px solid var(--fallback-bc, oklch(var(--bc) / 0.2));
		background-color: var(--fallback-b1, oklch(var(--b1) / 1));
		color: var(--fallback-bc, oklch(var(--bc) / 1));
	}
	:global(#qr-reader) {
		border: none !important;
	}
	:global(#qr-reader__dashboard_section_csr span) {
		color: var(--fallback-bc, oklch(var(--bc) / 1)) !important;
	}
</style>
