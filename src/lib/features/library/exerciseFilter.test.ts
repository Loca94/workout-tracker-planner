import { describe, expect, it } from 'vitest';
import type { Exercise } from '#lib/model/exercise.ts';
import { seedExercises } from '#lib/model/seed/index.ts';
import {
	isFiltering,
	matchesFilter,
	matchesSearch,
	NO_FILTER,
	trainedMuscles,
	type ExerciseFilter
} from './exerciseFilter';

function seed(id: string): Exercise {
	return seedExercises.find((exercise) => exercise.id === id)!;
}

function matchingIds(filter: Partial<ExerciseFilter>): string[] {
	return seedExercises
		.filter((exercise) => matchesFilter(exercise, { ...NO_FILTER, ...filter }))
		.map((exercise) => exercise.id);
}

describe('matchesSearch', () => {
	it('lets everything through for an empty or blank query', () => {
		expect(matchesSearch(seed('halo'), '')).toBe(true);
		expect(matchesSearch(seed('halo'), '   ')).toBe(true);
	});

	it('ignores case', () => {
		expect(matchesSearch(seed('halo'), 'HALO')).toBe(true);
	});

	it('matches part of a word', () => {
		expect(matchesSearch(seed('halo'), 'hal')).toBe(true);
		expect(matchesSearch(seed('pull-up'), 'chin')).toBe(true);
	});

	it('finds an exercise by a variation name', () => {
		expect(matchesSearch(seed('halo'), 'squat halo')).toBe(true);
		expect(matchesSearch(seed('swing'), 'hand-to-hand')).toBe(true);
	});

	it('needs every word of the query', () => {
		expect(matchesSearch(seed('halo'), 'halo snatch')).toBe(false);
	});

	it("treats ' and ’ alike", () => {
		expect(matchesSearch(seed('worlds-greatest-stretch'), "world's")).toBe(true);
	});

	it('finds Halo and every combo with a halo for "halo"', () => {
		expect(matchingIds({ query: 'halo' })).toEqual([
			'halo',
			'halo-squat-thruster',
			'kneeling-halo-extension'
		]);
	});
});

describe('trainedMuscles', () => {
	it("includes the exercise's primary and secondary muscles and every variation's additions", () => {
		expect(trainedMuscles(seed('halo'))).toEqual(
			new Set(['shoulders', 'grip', 'core', 'quads', 'glutes', 'hips'])
		);
	});
});

describe('matchesFilter', () => {
	it('lets everything through with no filter', () => {
		expect(matchingIds({})).toHaveLength(seedExercises.length);
	});

	it('keeps any of the selected categories', () => {
		const ids = matchingIds({ categories: ['bodyweight', 'mobility'] });

		expect(ids).toContain('push-up');
		expect(ids).toContain('pigeon');
		expect(ids).not.toContain('swing');
	});

	it('keeps exercises that train a selected muscle through a variation', () => {
		expect(matchingIds({ muscles: ['quads'] })).toContain('halo');
	});

	it('keeps exercises that train any of the selected muscles', () => {
		const ids = matchingIds({ muscles: ['calves', 'biceps'] });

		expect(ids).toContain('forward-fold');
		expect(ids).toContain('curl');
	});

	it('needs the search, a category and a muscle to match together', () => {
		expect(matchingIds({ query: 'halo', categories: ['kettlebell'], muscles: ['chest'] })).toEqual([
			'kneeling-halo-extension'
		]);
	});
});

describe('isFiltering', () => {
	it('is false for no filter and a blank query', () => {
		expect(isFiltering(NO_FILTER)).toBe(false);
		expect(isFiltering({ ...NO_FILTER, query: '  ' })).toBe(false);
	});

	it('is true once a chip is selected', () => {
		expect(isFiltering({ ...NO_FILTER, muscles: ['core'] })).toBe(true);
	});
});
