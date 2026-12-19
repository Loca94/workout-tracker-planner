<script lang="ts">
	type Props = { text: string; label?: string };

	let { text, label }: Props = $props();

	const parts = $derived(text.split(':'));

	const sizeFittingHoursOnAPhone = 'text-[clamp(3rem,20vw,14rem)]';
	// daisyUI's one-second roll would show each number half a second after its beep.
	const quickRoll = '*:before:duration-200 *:after:duration-200';
</script>

<span
	class={['countdown flex justify-center font-bold', sizeFittingHoursOnAPhone, quickRoll]}
	aria-label={label ? `${label}: ${text}` : undefined}
>
	{#each parts as part, index (index)}
		{index > 0 ? ':' : ''}<span style:--value={Number(part)} style:--digits={part.length}
			>{part}</span
		>
	{/each}
</span>
