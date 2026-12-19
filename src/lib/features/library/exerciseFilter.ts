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

export function matchesFilter(exercise: Exercise, filter: ExerciseFilter): boolean {
	if (!matchesSearch(exercise, filter.query)) return false;
	if (filter.categories.length > 0 && !filter.categories.includes(exercise.category)) return false;
	if (filter.muscles.length === 0) return true;

	const trained = trainedMuscles(exercise);
	return filter.muscles.some((group) => trained.has(group));
}

export function matchesSearch(exercise: Exercise, query: string): boolean {
	const names = [exercise.name, ...exercise.variations.map((variation) => variation.name)];
	const text = lowercaseWithPlainApostrophes(names.join(' '));

	return lowercaseWithPlainApostrophes(query)
		.split(/\s+/)
		.filter((word) => word !== '')
		.every((word) => text.includes(word));
}

function lowercaseWithPlainApostrophes(text: string): string {
	return text.toLowerCase().replaceAll('’', "'");
}

export function trainedMuscles(exercise: Exercise): Set<MuscleGroup> {
	const trained = new Set([...exercise.muscles.primary, ...exercise.muscles.secondary]);

	for (const variation of exercise.variations) {
		for (const group of variation.addsMuscles?.primary ?? []) trained.add(group);
		for (const group of variation.addsMuscles?.secondary ?? []) trained.add(group);
	}

	return trained;
}
