<script lang="ts">
	import type { ClassValue } from 'svelte/elements';
	import { muscleLevels } from '#lib/features/body/muscleLevels.ts';
	import { itemLabel } from '#lib/format/itemLabel.ts';
	import type { EnrichedItem } from '#lib/model/enrichWorkout.ts';
	import LoadMark from './LoadMark.svelte';

	type Props = { item: EnrichedItem; markClass?: ClassValue; class?: ClassValue };

	let { item, markClass = 'h-[2.6em] w-[2.1em]', class: className }: Props = $props();
</script>

<!-- What to do, next to what to do it with. The bell grows with the text. -->
<span class={['flex min-w-0 items-center gap-[0.6em]', className]}>
	<LoadMark kg={item.loadKg} levels={muscleLevels(item.muscles)} class={markClass} />
	<span class="min-w-0 text-balance">{itemLabel(item)}</span>
</span>
