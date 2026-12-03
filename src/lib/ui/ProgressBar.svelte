<script lang="ts">
	type Props = { value: number; label: string; size?: 'md' | 'thin' };

	let { value, label, size = 'md' }: Props = $props();

	const percent = $derived(Math.round(Math.min(Math.max(value, 0), 1) * 100));
</script>

<div
	role="progressbar"
	aria-label={label}
	aria-valuemin={0}
	aria-valuemax={100}
	aria-valuenow={percent}
	class={['overflow-hidden rounded-full bg-ink/15', size === 'md' ? 'h-3' : 'h-1']}
>
	<div class="h-full bg-ink" style:width="{percent}%"></div>
</div>
