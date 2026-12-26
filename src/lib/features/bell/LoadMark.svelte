<script lang="ts">
	import type { ClassValue } from 'svelte/elements';
	import BodyFigure from '#lib/features/body/BodyFigure.svelte';
	import type { MuscleLevels } from '#lib/features/body/muscleLevels.ts';
	import Bell from './Bell.svelte';

	/** The class sets the height and width. */
	type Props = { kg: number | undefined; levels: MuscleLevels; class: ClassValue };

	let { kg, levels, class: size }: Props = $props();
</script>

<!-- What an exercise is loaded with: a kettlebell or, without one, the body. -->
<span class={['grid shrink-0 place-items-center', size]}>
	{#if kg === undefined}
		<BodyFigure frontOnly {levels} class="h-full" />
	{:else}
		<Bell {kg} class="h-full" />
	{/if}
</span>
