import { describe, expect, it } from 'vitest';
import type { Exercise } from './exercise';
import { enrichWorkout } from './enrichWorkout';
import type { Workout } from './workout';

const halo: Exercise = {
	id: 'halo',
	name: 'Halo',
	category: 'kettlebell',
	muscles: { primary: ['shoulders'], secondary: ['grip', 'core'] },
	tips: ['Keep the bell close to your head'],
	variations: [
		{ id: 'halo', name: 'Halo', perSide: false },
		{ id: 'squat-halo', name: 'Squat halo', perSide: false, tips: ['Chest up in the squat'] }
	],
	defaultVariationId: 'halo'
};

const swing: Exercise = {
	id: 'swing',
	name: 'Swing',
	category: 'kettlebell',
	muscles: { primary: ['glutes', 'hamstrings'], secondary: ['grip', 'core'] },
	variations: [
		{ id: 'two-hand-swing', name: 'Two-hand swing', perSide: false },
		{ id: 'one-arm-swing', name: 'One-arm swing', perSide: true }
	],
	defaultVariationId: 'two-hand-swing'
};

function workoutWith(items: Array<{ exerciseId: string; variationId: string }>): Workout {
	return {
		id: 'w',
		name: 'Test',
		mode: 'amrap',
		config: { durationSec: 600 },
		items: items.map((ids) => ({ kind: 'reps', reps: 10, perSide: false, ...ids }))
	};
}

describe('enrichWorkout', () => {
	it('attaches exercise and variation names to every item', () => {
		const result = enrichWorkout(
			workoutWith([
				{ exerciseId: 'swing', variationId: 'one-arm-swing' },
				{ exerciseId: 'halo', variationId: 'squat-halo' }
			]),
			[halo, swing]
		);

		expect(result.ok).toBe(true);
		if (!result.ok) return;

		expect(result.enriched.items.map((item) => item.variationName)).toEqual([
			'One-arm swing',
			'Squat halo'
		]);
		expect(result.enriched.items[1].exerciseName).toBe('Halo');
	});

	it("attaches the exercise's tips, then the variation's", () => {
		const result = enrichWorkout(workoutWith([{ exerciseId: 'halo', variationId: 'squat-halo' }]), [
			halo
		]);

		expect(result.ok && result.enriched.items[0].tips).toEqual([
			'Keep the bell close to your head',
			'Chest up in the squat'
		]);
	});

	it('reports an exercise that does not exist', () => {
		const result = enrichWorkout(workoutWith([{ exerciseId: 'snatch', variationId: 'snatch' }]), [
			halo
		]);

		expect(result).toEqual({
			ok: false,
			problems: ['Row 1: the exercise "snatch" doesn\'t exist']
		});
	});

	it('reports a variation that belongs to another exercise', () => {
		const result = enrichWorkout(
			workoutWith([{ exerciseId: 'halo', variationId: 'one-arm-swing' }]),
			[halo, swing]
		);

		expect(result).toEqual({
			ok: false,
			problems: ['Row 1: Halo has no variation "one-arm-swing"']
		});
	});

	it('reports every problem, not just the first', () => {
		const result = enrichWorkout(
			workoutWith([
				{ exerciseId: 'halo', variationId: 'halo' },
				{ exerciseId: 'snatch', variationId: 'snatch' },
				{ exerciseId: 'swing', variationId: 'kneeling-swing' }
			]),
			[halo, swing]
		);

		expect(result.ok).toBe(false);
		if (result.ok) return;

		expect(result.problems).toHaveLength(2);
		expect(result.problems[0]).toMatch(/^Row 2:/);
		expect(result.problems[1]).toMatch(/^Row 3:/);
	});
});
