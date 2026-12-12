import { EXERCISE_CATEGORIES, type ExerciseCategory } from '#lib/model/exercise.ts';
import { MUSCLE_GROUPS, type MuscleGroup } from '#lib/model/muscles.ts';
import type { ExerciseFilter } from './exerciseFilter';

/** Unknown values (an old or hand-edited link) are dropped. */
export function filterFromParams(params: Pick<URLSearchParams, 'get' | 'getAll'>): ExerciseFilter {
	return {
		query: params.get('q') ?? '',
		categories: params.getAll('category').filter(isCategory),
		muscles: params.getAll('muscle').filter(isMuscleGroup)
	};
}

export function filterToParams(filter: ExerciseFilter): URLSearchParams {
	const params = new URLSearchParams();

	if (filter.query !== '') params.set('q', filter.query);
	for (const category of filter.categories) params.append('category', category);
	for (const group of filter.muscles) params.append('muscle', group);

	return params;
}

function isCategory(value: string): value is ExerciseCategory {
	return (EXERCISE_CATEGORIES as readonly string[]).includes(value);
}

function isMuscleGroup(value: string): value is MuscleGroup {
	return (MUSCLE_GROUPS as readonly string[]).includes(value);
}
