<script lang="ts">
	type Props = { text: string; tag?: 'h1' | 'p' };

	let { text, tag = 'h1' }: Props = $props();

	const words = $derived(text.split(/\s/));
	const lettersPerLine = $derived(
		Math.max(...words.map((word) => word.length), Math.ceil(text.length / 2), 1)
	);
</script>

<!-- As big as its longest word allows, or as fits in about two lines: a wide letter is about 0.75em. -->
<svelte:element this={tag} class="@container">
	<span
		class="block text-[min(var(--largest),calc(100cqi/(var(--letters)*0.75)))] type-name [--largest:5.5rem] lg:[--largest:7rem]"
		style:--letters={lettersPerLine}
	>
		{text}
	</span>
</svelte:element>
