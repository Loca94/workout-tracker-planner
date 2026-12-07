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
<dialog
	{@attach syncOpen}
	aria-labelledby={titleId}
	onclose={() => (open = false)}
	class="m-auto w-[min(28rem,calc(100%-2rem))] rounded bg-surface p-6 text-ink backdrop:bg-ink/50"
>
	<h2 id={titleId} class="text-xl font-bold">{title}</h2>
	{#if children}
		<div class="mt-2 text-muted">{@render children()}</div>
	{/if}
	{#if actions}
		<div class="mt-6 flex flex-wrap justify-end gap-3">{@render actions()}</div>
	{/if}
</dialog>
