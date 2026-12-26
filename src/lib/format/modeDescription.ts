import type { WorkoutMode } from '#lib/model/workout.ts';

const descriptions: Record<WorkoutMode, string> = {
	amrap: 'As many rounds as you can',
	emom: 'A new set every minute',
	intervals: 'Timed work and rest'
};

export function modeDescription(mode: WorkoutMode): string {
	return descriptions[mode];
}
