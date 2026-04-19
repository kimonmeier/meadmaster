<script lang="ts">
	import '$lib/components/quill/quill.css'; // Wir binden quill core css global oder local ein
	import { onMount } from 'svelte';
	import Quill from 'quill';

	let {
		content = $bindable(),
		disabled = false,
		placeholder = 'Notiz hier eingeben...'
	} = $props();

	let editorElement: HTMLElement;
	let quill: Quill;

	onMount(() => {
		quill = new Quill(editorElement, {
			modules: {
				toolbar: [
					[{ header: [1, 2, false] }],
					['bold', 'italic', 'underline', 'strike'],
					[{ list: 'ordered' }, { list: 'bullet' }],
					['link', 'clean']
				]
			},
			theme: 'snow',
			placeholder,
			readOnly: disabled
		});

		// Wenn sich der externe Wert ändert (z.B. zurückgesetzt wird)
		$effect(() => {
			if (content === '' && quill.root.innerHTML !== '<p><br></p>') {
				quill.root.innerHTML = '';
			}
		});

		quill.on('text-change', () => {
			content = quill.root.innerHTML;
		});
	});
</script>

<div class="rounded-box border border-base-300 bg-base-100">
	<div bind:this={editorElement} class="min-h-[150px] bg-base-100"></div>
</div>

<style>
	/* Make Quill respect DaisyUI theme colors where possible */
	:global(.ql-toolbar.ql-snow) {
		border-top-left-radius: 0.5rem;
		border-top-right-radius: 0.5rem;
		border-color: var(--fallback-bc, oklch(var(--bc) / 0.2)) !important;
		background-color: var(--fallback-b2, oklch(var(--b2) / 1));
	}
	:global(.ql-container.ql-snow) {
		border-bottom-left-radius: 0.5rem;
		border-bottom-right-radius: 0.5rem;
		border-color: var(--fallback-bc, oklch(var(--bc) / 0.2)) !important;
	}
</style>
