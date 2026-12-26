import type { MuscleScore } from '#lib/model/muscleBalance.ts';
import type { MuscleGroup, Muscles } from '#lib/model/muscles.ts';

/** How strongly each group shows on the body, from 0 to 1. */
export type MuscleLevels = Partial<Record<MuscleGroup, number>>;

const SECONDARY_LEVEL = 0.5;

export function muscleLevels({ primary, secondary }: Muscles): MuscleLevels {
	const levels: MuscleLevels = {};
	for (const group of primary) levels[group] = 1;
	for (const group of secondary) levels[group] = SECONDARY_LEVEL;
	return levels;
}

/** The most trained group is at full strength, the others in proportion to it. */
export function balanceLevels(trained: MuscleScore[]): MuscleLevels {
	const highest = Math.max(...trained.map(({ primary, secondary }) => primary + secondary));
	const levels: MuscleLevels = {};
	for (const { group, primary, secondary } of trained) {
		levels[group] = (primary + secondary) / highest;
	}
	return levels;
}
