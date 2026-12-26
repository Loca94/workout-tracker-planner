import type { MuscleGroup, Muscles } from '#lib/model/muscles.ts';
import { muscleLabel } from './muscleLabel';

const list = new Intl.ListFormat('en-GB', { type: 'conjunction' });

/** The secondary groups come after "plus". */
export function musclesLabel({ primary, secondary }: Muscles): string {
	if (primary.length === 0 && secondary.length === 0) return 'No muscles set';
	if (primary.length === 0) return `Trains ${names(secondary)} as secondary`;
	if (secondary.length === 0) return `Trains ${names(primary)}`;
	return `Trains ${names(primary)}, plus ${names(secondary)}`;
}

function names(groups: MuscleGroup[]): string {
	return list.format(groups.map((group) => muscleLabel(group).toLowerCase()));
}
