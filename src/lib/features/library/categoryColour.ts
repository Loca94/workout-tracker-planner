import type { ExerciseCategory } from '#lib/model/exercise.ts';

const panels: Record<ExerciseCategory, string> = {
	kettlebell: 'bg-primary text-primary-content',
	bodyweight: 'bg-secondary text-secondary-content',
	mobility: 'bg-accent text-accent-content'
};

const inks: Record<ExerciseCategory, string> = {
	kettlebell: 'text-kettlebell',
	bodyweight: 'text-bodyweight',
	mobility: 'text-mobility'
};

/** A surface filled with the category's colour. */
export function categoryPanel(category: ExerciseCategory): string {
	return panels[category];
}

/** The category's colour drawn on the page or on a card. */
export function categoryInk(category: ExerciseCategory): string {
	return inks[category];
}
