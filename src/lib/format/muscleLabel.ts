import type { MuscleGroup } from '#lib/model/muscles.ts';

const labels: Record<MuscleGroup, string> = {
	shoulders: 'Shoulders',
	chest: 'Chest',
	'upper-back': 'Upper back',
	lats: 'Lats',
	biceps: 'Biceps',
	triceps: 'Triceps',
	grip: 'Grip',
	core: 'Core',
	glutes: 'Glutes',
	quads: 'Quads',
	hamstrings: 'Hamstrings',
	calves: 'Calves',
	hips: 'Hips'
};

export function muscleLabel(group: MuscleGroup): string {
	return labels[group];
}
