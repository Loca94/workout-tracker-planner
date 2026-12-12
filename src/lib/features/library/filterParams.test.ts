import { describe, expect, it } from 'vitest';
import { filterFromParams, filterToParams } from './filterParams';

describe('filterFromParams', () => {
	it('reads the search and the chips', () => {
		const params = new URLSearchParams('q=halo&category=kettlebell&muscle=quads&muscle=core');

		expect(filterFromParams(params)).toEqual({
			query: 'halo',
			categories: ['kettlebell'],
			muscles: ['quads', 'core']
		});
	});

	it('drops unknown categories and muscles', () => {
		const params = new URLSearchParams('category=cardio&muscle=neck&muscle=hips');

		expect(filterFromParams(params)).toEqual({ query: '', categories: [], muscles: ['hips'] });
	});
});

describe('filterToParams', () => {
	it('writes only what is set', () => {
		const params = filterToParams({ query: '', categories: [], muscles: ['upper-back'] });

		expect(params.toString()).toBe('muscle=upper-back');
	});

	it('round-trips through filterFromParams', () => {
		const filter = { query: 'squat halo', categories: ['mobility' as const], muscles: [] };

		expect(filterFromParams(filterToParams(filter))).toEqual(filter);
	});
});
