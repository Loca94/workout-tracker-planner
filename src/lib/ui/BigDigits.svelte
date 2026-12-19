<script lang="ts">
	type Props = { text: string; label?: string };

	let { text, label }: Props = $props();

	// The dvh limit keeps the digits from filling a phone held sideways.
	const sizeFittingMinutes = 'text-[clamp(3rem,min(30vw,42dvh),14rem)]';
	const sizeFittingHours = 'text-[clamp(3rem,min(20vw,42dvh),14rem)]';

	const showsHours = $derived(text.split(':').length === 3);
</script>

<span
	class={[
		'block leading-none font-bold tabular-nums',
		showsHours ? sizeFittingHours : sizeFittingMinutes
	]}
	aria-label={label ? `${label}: ${text}` : undefined}
>
	{text}
</span>
