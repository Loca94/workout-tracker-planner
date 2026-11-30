import type { WorkoutMode } from '#lib/model/workout.ts';

const labels: Record<WorkoutMode, string> = {
	emom: 'EMOM',
	amrap: 'AMRAP',
	intervals: 'Intervals'
};

export function modeLabel(mode: WorkoutMode): string {
	return labels[mode];
}
