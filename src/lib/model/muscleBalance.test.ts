import { describe, expect, it } from 'vitest';
import { muscleBalance } from './muscleBalance';
import { seedExercises } from './seed';

function item(exerciseId: string, variationId: string) {
	return { exerciseId, variationId };
}

const gobletSquat = item('goblet-squat', 'goblet-squat');

describe('muscleBalance', () => {
	it('scores 1 for a primary group and 0.5 for a secondary one, the variation included', () => {
		const balance = muscleBalance(
			[item('halo', 'squat-halo'), gobletSquat, item('swing', 'no-such-variation')],
			seedExercises
		);

		expect(balance.trained).toEqual([
			{ group: 'shoulders', primary: 1, secondary: 0 },
			{ group: 'upper-back', primary: 0, secondary: 0.5 },
			{ group: 'grip', primary: 0, secondary: 0.5 },
			{ group: 'core', primary: 0, secondary: 1 },
			{ group: 'glutes', primary: 2, secondary: 0 },
			{ group: 'quads', primary: 2, secondary: 0 }
		]);
		expect(balance.untrained).toContain('calves');
	});

	it('calls a complex full body when it covers the upper body, the core and the legs', () => {
		const balance = muscleBalance(
			[item('swing', 'two-hand-swing'), item('halo', 'halo'), gobletSquat],
			seedExercises
		);

		expect(balance.focus).toBe('full-body');
	});

	it('otherwise names the strongest areas, with the leg muscles as one', () => {
		const balance = muscleBalance([item('curl', 'curl'), gobletSquat], seedExercises);

		expect(balance.focus).toEqual(['legs', 'biceps']);
	});
});
