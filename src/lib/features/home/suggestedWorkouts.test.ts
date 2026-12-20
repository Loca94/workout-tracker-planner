import { describe, expect, it } from 'vitest';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import type { Session } from '#lib/model/session.ts';
import type { Workout } from '#lib/model/workout.ts';
import { suggestedWorkouts } from './suggestedWorkouts';

const [template] = seedWorkouts;

function workout(id: string, favourite?: boolean): Workout {
	return { ...template!, id, favourite };
}

function session(workoutId: string, startedAt: number): Session {
	return {
		id: `${workoutId}-${startedAt}`,
		played: { workout: workout(workoutId), items: [] },
		startedAt,
		endedAt: startedAt,
		activeMs: 0,
		status: 'completed',
		result: { kind: 'intervals', completedIntervals: 0 }
	};
}

function ids(workouts: Workout[], sessions: Session[]): string[] {
	return suggestedWorkouts(workouts, sessions).map((suggestion) => suggestion.workout.id);
}

describe('suggestedWorkouts', () => {
	it('puts favourites first, then the most recently trained, then the rest as given', () => {
		const workouts = [workout('a'), workout('b'), workout('c'), workout('d', true)];

		expect(ids(workouts, [session('c', 1)])).toEqual(['d', 'c', 'a']);
	});

	it('shows every favourite, even more than three', () => {
		const workouts = ['a', 'b', 'c', 'd'].map((id) => workout(id, true));

		expect(ids([...workouts, workout('e')], [])).toEqual(['a', 'b', 'c', 'd']);
	});

	it('gives each workout its latest session', () => {
		const sessions = [session('a', 2), session('a', 5), session('a', 3)];

		expect(suggestedWorkouts([workout('a')], sessions)[0]!.lastSession?.startedAt).toBe(5);
	});
});
