import { describe, expect, it } from 'vitest';
import { seedExercises } from '#lib/model/seed/index.ts';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import { workoutSummary } from './workoutSummary';

function seedWorkout(id: string) {
	return seedWorkouts.find((workout) => workout.id === id)!;
}

describe('workoutSummary', () => {
	it.each([
		['sample-emom', 'EMOM · 09:00 · 3 exercises'],
		['sample-amrap', 'AMRAP · 20:00 · 5 exercises'],
		['sample-tabata', 'Intervals · 03:50 · 1 exercise'],
		['sample-mobility', 'Intervals · 03:30 · 2 exercises']
	])('summarises %s as "%s"', (id, summary) => {
		expect(workoutSummary(seedWorkout(id), seedExercises)).toBe(summary);
	});

	it('leaves out the duration when an exercise is missing', () => {
		expect(workoutSummary(seedWorkout('sample-emom'), [])).toBe('EMOM · 3 exercises');
	});
});
