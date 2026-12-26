import type { WorkoutItem } from '#lib/model/workout.ts';

/** Leaves out the load: that is a bell drawn next to it. */
export function itemLabel(item: WorkoutItem & { variationName: string }): string {
	const target = item.kind === 'reps' ? `×${item.reps}` : `${item.holdSec} s`;
	const side = item.perSide ? ' / side' : '';

	return `${item.variationName} ${target}${side}`;
}
