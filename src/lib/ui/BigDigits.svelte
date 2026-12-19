<script lang="ts">
	type Props = { text: string; label?: string };

	let { text, label }: Props = $props();

	const sizeFittingHoursOnAPhone = 'text-[clamp(3rem,20vw,14rem)]';
</script>

<span
	class={['block leading-none font-bold tabular-nums', sizeFittingHoursOnAPhone]}
	aria-label={label ? `${label}: ${text}` : undefined}
>
	{text}
</span>
