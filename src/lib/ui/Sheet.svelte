<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		open: boolean;
		title: string;
		header?: Snippet;
		children: Snippet;
		actions: Snippet;
	};

	let { open = $bindable(), title, header, children, actions }: Props = $props();

	const titleId = $props.id();

	function syncOpen(dialog: HTMLDialogElement): void {
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}
</script>

<dialog
	{@attach syncOpen}
	aria-labelledby={titleId}
	onclose={() => (open = false)}
	class="modal modal-bottom sm:modal-middle"
>
	<div class="modal-box flex h-[85dvh] flex-col gap-3 p-4 text-base-content">
		<h2 id={titleId} class="text-xl font-bold">{title}</h2>
		{@render header?.()}
		<div class="min-h-0 flex-1 overflow-y-auto">{@render children()}</div>
		<div class="modal-action mt-0">{@render actions()}</div>
	</div>
</dialog>
