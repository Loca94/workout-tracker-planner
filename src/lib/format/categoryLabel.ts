import type { ExerciseCategory } from '#lib/model/exercise.ts';

const labels: Record<ExerciseCategory, string> = {
	kettlebell: 'Kettlebell',
	bodyweight: 'Bodyweight',
	mobility: 'Mobility'
};

export function categoryLabel(category: ExerciseCategory): string {
	return labels[category];
}
