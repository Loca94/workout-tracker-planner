<script lang="ts">
	import { bellStyle, hasBand } from './bellColour';

	type Props = { kg: number; class: string };

	let { kg, class: className }: Props = $props();

	const HANDLE = 'M12.6 20.5L14.4 8.4C14.9 5 17 3 20.4 3H23.6C27 3 29.1 5 29.6 8.4L31.4 20.5';
	const BALL =
		'M22 13.6C32.4 13.6 40.4 21.2 40.4 31.2C40.4 38.4 36.6 44.4 31.4 47.6C30.6 48.1 29.8 48.4 28.8 48.4H15.2C14.2 48.4 13.4 48.1 12.6 47.6C7.4 44.4 3.6 38.4 3.6 31.2C3.6 21.2 11.6 13.6 22 13.6Z';

	const numberSize = $derived(String(kg).length > 2 ? 14 : 20);
</script>

<svg viewBox="0 -3 44 55" role="img" aria-label="{kg} kg" class={className} style={bellStyle(kg)}>
	<!-- An outline in the page's colour: a green bell would disappear on a green panel. -->
	<g class="stroke-base-100">
		<path d={HANDLE} fill="none" stroke-width="10" />
		<path d={BALL} stroke-width="5" />
	</g>
	<path d={HANDLE} fill="none" stroke="var(--bell)" stroke-width="5.4" />
	{#if hasBand(kg)}
		<path d="M11.2 13.2L17 14M27 14L32.8 13.2" stroke="oklch(20% 0.02 260)" stroke-width="3" />
	{/if}
	<path d={BALL} fill="var(--bell)" />
	<text
		x="22"
		y={31 + numberSize * 0.36}
		text-anchor="middle"
		fill="var(--bell-ink)"
		font-size={numberSize}
		class="type-number"
	>
		{kg}
	</text>
</svg>
