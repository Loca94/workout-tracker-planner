<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = { open: boolean; title: string; children?: Snippet; actions?: Snippet };

	let { open = $bindable(), title, children, actions }: Props = $props();

	const titleId = $props.id();

	// An attachment re-runs when `open` changes; `showModal()` is what makes the dialog modal.
	function syncOpen(dialog: HTMLDialogElement): void {
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}
</script>

<!-- Esc and the browser's own close fire "close", which keeps `open` in sync. -->
<dialog {@attach syncOpen} aria-labelledby={titleId} onclose={() => (open = false)} class="modal">
	<!-- Without its own text colour the box would take the one of the screen it's opened from. -->
	<div class="modal-box text-base-content">
		<h2 id={titleId} class="text-xl font-bold">{title}</h2>
		{#if children}
			<div class="mt-2">{@render children()}</div>
		{/if}
		{#if actions}
			<div class="modal-action flex-wrap *:grow sm:*:grow-0">{@render actions()}</div>
		{/if}
	</div>
</dialog>
