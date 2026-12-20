import type { WorkoutItem } from '#lib/model/workout.ts';

export function itemLabel(item: WorkoutItem & { variationName: string }): string {
	const target = item.kind === 'reps' ? `×${item.reps}` : `${item.holdSec} s`;
	const side = item.perSide ? ' / side' : '';
	const load = item.loadKg === undefined ? '' : ` · ${item.loadKg} kg`;

	return `${item.variationName} ${target}${side}${load}`;
}
