<script lang="ts">
	type Props = { value: number; label: string; size?: 'md' | 'thin' };

	let { value, label, size = 'md' }: Props = $props();

	const percent = $derived(Math.round(Math.min(Math.max(value, 0), 1) * 100));
</script>

<!-- text-current: the bar takes the text colour, so it shows on every phase background. -->
<progress
	class={['progress w-full text-current', size === 'md' ? 'h-3' : 'h-1']}
	value={percent}
	max="100"
	aria-label={label}
></progress>
