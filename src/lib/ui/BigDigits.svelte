<script lang="ts">
	type Props = { text: string; label?: string };

	let { text, label }: Props = $props();
</script>

<!-- 20vw keeps "00:00" at ~60% of a phone's width and still fits "1:00:00". -->
<span
	class="block text-[clamp(3rem,20vw,14rem)] leading-none font-bold tabular-nums"
	aria-label={label ? `${label}: ${text}` : undefined}
>
	{text}
</span>
