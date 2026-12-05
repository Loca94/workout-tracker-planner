import type { EnrichedItem } from '#lib/model/enrichWorkout.ts';

/** E.g. "Halo ×5 / side · 12 kg" or "Couch stretch 60 s / side". */
export function itemLabel(item: EnrichedItem): string {
	const target = item.kind === 'reps' ? `×${item.reps}` : `${item.holdSec} s`;
	const side = item.perSide ? ' / side' : '';
	const load = item.loadKg === undefined ? '' : ` · ${item.loadKg} kg`;

	return `${item.variationName} ${target}${side}${load}`;
}
