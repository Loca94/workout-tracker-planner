import type { Exercise, ExerciseCategory } from '#lib/model/exercise.ts';
import type { MuscleGroup } from '#lib/model/muscles.ts';

export type ExerciseFilter = {
	query: string;
	categories: ExerciseCategory[];
	muscles: MuscleGroup[];
};

export const NO_FILTER: ExerciseFilter = { query: '', categories: [], muscles: [] };

export function isFiltering(filter: ExerciseFilter): boolean {
	return filter.query.trim() !== '' || filter.categories.length > 0 || filter.muscles.length > 0;
}

/** An empty chip group lets everything through; inside a group any chip may match. */
export function matchesFilter(exercise: Exercise, filter: ExerciseFilter): boolean {
	if (!matchesSearch(exercise, filter.query)) return false;
	if (filter.categories.length > 0 && !filter.categories.includes(exercise.category)) return false;
	if (filter.muscles.length === 0) return true;

	const trained = trainedMuscles(exercise);
	return filter.muscles.some((group) => trained.has(group));
}

/**
 * Every word of the query must appear in the exercise's name or in one of its variations' names,
 * as any part of a word: "halo" finds Halo and every combo with a halo.
 */
export function matchesSearch(exercise: Exercise, query: string): boolean {
	const names = [exercise.name, ...exercise.variations.map((variation) => variation.name)];
	const text = normalize(names.join(' '));

	return normalize(query)
		.split(/\s+/)
		.filter((word) => word !== '')
		.every((word) => text.includes(word));
}

// The seed writes "World’s"; a keyboard types "World's".
function normalize(text: string): string {
	return text.toLowerCase().replaceAll('’', "'");
}

/** Primary or secondary, on the exercise or added by any of its variations. */
export function trainedMuscles(exercise: Exercise): Set<MuscleGroup> {
	const trained = new Set([...exercise.muscles.primary, ...exercise.muscles.secondary]);

	for (const variation of exercise.variations) {
		for (const group of variation.addsMuscles?.primary ?? []) trained.add(group);
		for (const group of variation.addsMuscles?.secondary ?? []) trained.add(group);
	}

	return trained;
}
