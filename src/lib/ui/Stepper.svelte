<script lang="ts">
	import Button from './Button.svelte';

	type Props = { value: number; label: string; min?: number; max?: number; step?: number };

	let { value = $bindable(), label, min = 0, max = Infinity, step = 1 }: Props = $props();

	const labelId = $props.id();

	function change(by: number) {
		value = Math.min(Math.max(value + by, min), max);
	}
</script>

<div role="group" aria-labelledby={labelId} class="flex flex-col gap-1">
	<span id={labelId} class="text-sm font-medium text-muted">{label}</span>
	<div class="flex items-center gap-3">
		<Button
			variant="secondary"
			aria-label="Decrease {label}"
			disabled={value <= min}
			onclick={() => change(-step)}>−</Button
		>
		<output class="min-w-12 text-center text-2xl font-bold tabular-nums" aria-live="polite">
			{value}
		</output>
		<Button
			variant="secondary"
			aria-label="Increase {label}"
			disabled={value >= max}
			onclick={() => change(step)}>+</Button
		>
	</div>
</div>
