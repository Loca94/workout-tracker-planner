<script lang="ts">
	import type { ClassValue } from 'svelte/elements';
	import type { MuscleGroup } from '#lib/model/muscles.ts';
	import { BACK, FRONT, type BodyView } from './bodyShapes';
	import type { MuscleLevels } from './muscleLevels';

	type Props = {
		levels: MuscleLevels;
		frontOnly?: boolean;
		/** Makes the muscles clickable. Only a shortcut: each also needs a control with a name. */
		onpick?: (group: MuscleGroup) => void;
		class: ClassValue;
	};

	let { levels, frontOnly = false, onpick, class: className }: Props = $props();

	const VIEW_WIDTH = 92;
	const HEIGHT = 222;
	const GAP = 6;

	const front = { view: FRONT, centre: VIEW_WIDTH / 2 };
	const back = { view: BACK, centre: VIEW_WIDTH * 1.5 + GAP };

	const views = $derived(frontOnly ? [front] : [front, back]);
	const width = $derived(frontOnly ? VIEW_WIDTH : VIEW_WIDTH * 2 + GAP);

	// On its own the front is an icon, too small for the palest shade.
	const untrained = $derived(frontOnly ? 0.35 : 0.18);

	function opacity(group: MuscleGroup): number {
		const level = levels[group] ?? 0;
		return untrained + (1 - untrained) * level;
	}

	function pick(event: MouseEvent): void {
		const shape = (event.target as Element).closest<SVGElement>('[data-muscle]');
		if (shape) onpick?.(shape.dataset.muscle as MuscleGroup);
	}

	function shapes(view: BodyView): [MuscleGroup, string][] {
		return Object.entries(view.muscles) as [MuscleGroup, string][];
	}
</script>

<!-- Decorative: the muscles are always named next to it. -->
<svg
	viewBox="0 0 {width} {HEIGHT}"
	fill="currentColor"
	aria-hidden="true"
	class={[onpick && 'cursor-pointer', className]}
	onclick={onpick && pick}
>
	{#each views as { view, centre } (centre)}
		{#each [1, -1] as mirror (mirror)}
			<g transform="translate({centre} 0) scale({mirror} 1)">
				<path d={view.neutral} opacity={untrained * 0.8} />
				{#each shapes(view) as [group, shape] (group)}
					<path
						d={shape}
						opacity={opacity(group)}
						data-muscle={group}
						stroke="transparent"
						stroke-width="3"
						pointer-events="all"
						class="transition-opacity"
					/>
				{/each}
			</g>
		{/each}
	{/each}
</svg>
