import { describe, expect, it } from 'vitest';
import { seedExercises } from './index';

describe('seedExercises', () => {
	it('has 41 exercises with unique ids', () => {
		const ids = seedExercises.map((exercise) => exercise.id);

		expect(ids).toHaveLength(41);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it('gives every exercise a guide', () => {
		const withoutGuide = seedExercises.filter(
			(exercise) => !exercise.howTo || !exercise.tips?.length || !exercise.avoid?.length
		);

		expect(withoutGuide.map((exercise) => exercise.id)).toEqual([]);
	});
});
