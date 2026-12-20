import { describe, expect, it } from 'vitest';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import type { Workout } from '#lib/model/workout.ts';
import {
	changeMode,
	draftFromWorkout,
	emptyDraft,
	holdsOnly,
	workoutFromDraft
} from './workoutDraft';

function seed(id: string): Workout {
	return seedWorkouts.find((workout) => workout.id === id)!;
}

describe('draftFromWorkout and workoutFromDraft', () => {
	it.each(seedWorkouts.map((workout) => [workout.name, workout] as const))(
		'give back %s unchanged',
		(_name, workout) => {
			expect(workoutFromDraft(draftFromWorkout(workout), workout)).toEqual(workout);
		}
	);

	it('shows an AMRAP in minutes and saves it in seconds', () => {
		const draft = draftFromWorkout(seed('sample-amrap'));
		expect(draft.amrapMinutes).toBe(20);

		draft.amrapMinutes = 12;
		expect(workoutFromDraft(draft, seed('sample-amrap')).config).toEqual({ durationSec: 720 });
	});

	it('keeps what the form doesn’t edit: the id, the description and the favourite', () => {
		const original = { ...seed('sample-emom'), description: 'Legs day', favourite: true };
		const draft = draftFromWorkout(original);
		draft.name = 'Renamed';

		const saved = workoutFromDraft(draft, original);

		expect(saved).toMatchObject({
			id: original.id,
			description: 'Legs day',
			favourite: true,
			name: 'Renamed'
		});
	});

	it('saves the rows as they are on screen', () => {
		const original = seed('sample-emom');
		const draft = draftFromWorkout(original);

		draft.rows.splice(0, 1);

		expect(workoutFromDraft(draft, original).items).toEqual(original.items.slice(1));
	});

	it('saves the rest between rounds only when it has its own value', () => {
		const original = seed('sample-tabata');
		const draft = draftFromWorkout(original);

		expect(workoutFromDraft(draft, original).config).not.toHaveProperty('restBetweenRoundsSec');

		draft.ownRestBetweenRounds = true;
		draft.restBetweenRoundsSec = 0;
		expect(workoutFromDraft(draft, original).config).toMatchObject({ restBetweenRoundsSec: 0 });
	});

	it('starts the rest between rounds at the rest between exercises', () => {
		const draft = draftFromWorkout(seed('sample-tabata'));

		expect(draft.ownRestBetweenRounds).toBe(false);
		expect(draft.restBetweenRoundsSec).toBe(10);
	});
});

describe('emptyDraft', () => {
	it('is an unnamed EMOM of 10 minutes with no exercises', () => {
		expect(workoutFromDraft(emptyDraft(), { id: 'new-id' })).toEqual({
			id: 'new-id',
			name: '',
			description: undefined,
			mode: 'emom',
			config: { intervalSec: 60, intervals: 10 },
			items: []
		});
	});
});

describe('changeMode', () => {
	it('starts the new mode from its default settings', () => {
		const original = seed('sample-emom');
		const draft = draftFromWorkout(original);

		changeMode(draft, 'amrap');

		expect(workoutFromDraft(draft, original)).toMatchObject({
			mode: 'amrap',
			config: { durationSec: 1200 }
		});
	});

	it('forgets what was set before when the mode comes back', () => {
		const original = seed('sample-emom');
		const draft = draftFromWorkout(original);

		changeMode(draft, 'amrap');
		changeMode(draft, 'emom');

		expect(workoutFromDraft(draft, original).config).toEqual({ intervalSec: 60, intervals: 10 });
	});

	it('does nothing for the mode it already has', () => {
		const original = seed('sample-emom');
		const draft = draftFromWorkout(original);

		changeMode(draft, 'emom');

		expect(workoutFromDraft(draft, original)).toEqual(original);
	});
});

describe('holdsOnly', () => {
	it('is true for a mobility routine and false when a rep exercise is in it', () => {
		expect(holdsOnly(draftFromWorkout(seed('sample-mobility')).rows)).toBe(true);
		expect(holdsOnly(draftFromWorkout(seed('sample-tabata')).rows)).toBe(false);
	});

	it('is false when every row has been removed', () => {
		expect(holdsOnly([])).toBe(false);
	});
});
