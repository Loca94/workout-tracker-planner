import { describe, expect, it } from 'vitest';
import { formatClock } from '#lib/format/clock.ts';
import { seedExercises } from '#lib/model/seed/index.ts';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import { workoutTimeline } from './workoutTimeline';

function seedWorkout(id: string) {
	return seedWorkouts.find((workout) => workout.id === id)!;
}

describe('workoutTimeline', () => {
	it.each([
		['sample-emom', '09:00'],
		['sample-amrap', '20:00'],
		['sample-tabata', '03:50'],
		['sample-mobility', '03:30']
	])('%s takes %s', (id, total) => {
		expect(formatClock(workoutTimeline(seedWorkout(id), seedExercises)!.totalMs)).toBe(total);
	});

	it('is undefined when an exercise is missing', () => {
		expect(workoutTimeline(seedWorkout('sample-emom'), [])).toBeUndefined();
	});
});
