<script lang="ts">
	type Props = { text: string; label?: string };

	let { text, label }: Props = $props();

	const showsHours = $derived(text.split(':').length === 3);
</script>

<!-- As big as fits its parent, which must have a height. -->
<span
	class="@container-[size] block size-full"
	aria-label={label ? `${label}: ${text}` : undefined}
>
	<span
		class={[
			'block type-number leading-[0.8] font-stretch-[62%]',
			showsHours ? 'text-[min(125cqb,37cqi)]' : 'text-[min(125cqb,50cqi)]'
		]}
	>
		{text}
	</span>
</span>
