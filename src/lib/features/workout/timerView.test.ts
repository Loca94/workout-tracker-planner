import { describe, expect, it } from 'vitest';
import { buildTimeline } from '#lib/engine/buildTimeline.ts';
import { idlePlayback, playbackPosition, start } from '#lib/engine/playback.ts';
import { enrichWorkout, type EnrichedWorkout } from '#lib/model/enrichWorkout.ts';
import { seedExercises } from '#lib/model/seed/index.ts';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import type { Workout } from '#lib/model/workout.ts';
import { timerView, type TimerView } from './timerView';

function enrich(workout: Workout): EnrichedWorkout {
	const result = enrichWorkout(workout, seedExercises);
	if (!result.ok) throw new Error(result.problems.join('\n'));
	return result.enriched;
}

function viewAt(workout: Workout, elapsedSec: number): TimerView {
	const enriched = enrich(workout);
	const timeline = buildTimeline(enriched);
	const playback = start(idlePlayback, 0);
	return timerView(enriched, timeline, playbackPosition(playback, timeline, elapsedSec * 1000));
}

const emom = seedWorkouts[0];
const PREP_SEC = 10;

describe('timerView for an EMOM', () => {
	it('shows "Get ready" and the first exercise during the prep', () => {
		expect(viewAt(emom, 0)).toEqual({
			kind: 'prep',
			heading: 'Get ready',
			clock: '00:10',
			clockLabel: 'Time left',
			current: undefined,
			next: 'Two-hand swing ×15 · 24 kg',
			segmentProgress: 0,
			workoutProgress: 0
		});
	});

	it('numbers the minute and shows the current and next exercise', () => {
		const view = viewAt(emom, PREP_SEC + 61);

		expect(view.kind).toBe('work');
		expect(view.heading).toBe('Minute 2 / 9');
		expect(view.clock).toBe('00:59');
		expect(view.current).toBe('Goblet squat ×10 · 16 kg');
		expect(view.next).toBe('Halo ×5 / side · 12 kg');
	});

	it('has no next exercise in the last minute', () => {
		const view = viewAt(emom, PREP_SEC + 8 * 60 + 1);

		expect(view.heading).toBe('Minute 9 / 9');
		expect(view.next).toBeUndefined();
	});

	it('reports progress through the segment and the whole workout', () => {
		const view = viewAt(emom, PREP_SEC + 30);

		expect(view.segmentProgress).toBe(0.5);
		expect(view.workoutProgress).toBeCloseTo(40 / 550);
	});

	it('shows rest for the part of an interval after a hold', () => {
		const holdEmom: Workout = {
			id: 'hold-emom',
			name: 'Hold EMOM',
			mode: 'emom',
			config: { intervalSec: 60, intervals: 2 },
			items: [
				{
					kind: 'hold',
					exerciseId: 'couch-stretch',
					variationId: 'couch-stretch',
					holdSec: 20,
					perSide: true
				}
			]
		};

		const view = viewAt(holdEmom, PREP_SEC + 45);

		expect(view.kind).toBe('rest');
		expect(view.heading).toBe('Minute 1 / 2');
		expect(view.current).toBeUndefined();
		expect(view.next).toBe('Couch stretch 20 s / side');
	});
});

describe('timerView for intervals', () => {
	const tabata = seedWorkouts.find((workout) => workout.id === 'sample-tabata')!;
	const mobility = seedWorkouts.find((workout) => workout.id === 'sample-mobility')!;

	it('numbers the work blocks', () => {
		const view = viewAt(tabata, PREP_SEC + 2 * 30 + 5);

		expect(view.kind).toBe('work');
		expect(view.heading).toBe('Work 3 / 8');
		expect(view.current).toBe('Two-hand swing ×10 · 16 kg');
	});

	it('shows the next exercise during rest, with no current one', () => {
		const view = viewAt(tabata, PREP_SEC + 25);

		expect(view.kind).toBe('rest');
		expect(view.heading).toBe('Rest');
		expect(view.current).toBeUndefined();
		expect(view.next).toBe('Two-hand swing ×10 · 16 kg');
	});

	it('names the side of a per-side hold, and says "Switch side" for 2 s after the switch', () => {
		expect(viewAt(mobility, PREP_SEC + 10).side).toBe('Left side');
		expect(viewAt(mobility, PREP_SEC + 61).side).toBe('Switch side');
		expect(viewAt(mobility, PREP_SEC + 62).side).toBe('Right side');
	});

	it('skips the right side of the current hold when showing the next exercise', () => {
		expect(viewAt(mobility, PREP_SEC + 10).next).toBe('Pigeon 45 s / side');
	});

	it("shows the hold's tips, and none for reps", () => {
		expect(viewAt(mobility, PREP_SEC + 10).tips).toEqual([
			'Squeeze the glute of the back leg',
			'Breathe slowly'
		]);
		expect(viewAt(tabata, PREP_SEC + 5).tips).toBeUndefined();
		expect(viewAt(tabata, PREP_SEC + 5).side).toBeUndefined();
	});

	it('counts a per-side hold as one work block', () => {
		expect(viewAt(mobility, PREP_SEC + 10).heading).toBe('Work 1 / 2');
		expect(viewAt(mobility, PREP_SEC + 70).heading).toBe('Work 1 / 2');
		expect(viewAt(mobility, PREP_SEC + 130).heading).toBe('Work 2 / 2');
	});
});

describe('timerView for an AMRAP', () => {
	const amrap = seedWorkouts[1];
	const roundItems = [
		'One-arm swing ×10 / side · 16 kg',
		'Goblet squat ×10 · 16 kg',
		'Squat halo ×6 · 12 kg',
		'Push-up ×10',
		'Pull-up ×4'
	];

	it('lists every exercise of the round during the prep', () => {
		expect(viewAt(amrap, 0).roundItems).toEqual(roundItems);
	});

	it('keeps listing the round during the work', () => {
		expect(viewAt(amrap, PREP_SEC + 300).roundItems).toEqual(roundItems);
	});
});

describe('timerView for other modes', () => {
	it('has no round list', () => {
		expect(viewAt(emom, PREP_SEC + 1).roundItems).toBeUndefined();
	});
});

describe('the clock in an AMRAP', () => {
	const amrap = seedWorkouts[1];

	it('counts down during the prep', () => {
		const view = viewAt(amrap, 3);

		expect(view.clock).toBe('00:07');
		expect(view.clockLabel).toBe('Time left');
	});

	it('counts up once the work starts', () => {
		expect(viewAt(amrap, PREP_SEC).clock).toBe('00:00');

		const view = viewAt(amrap, PREP_SEC + 61.5);

		expect(view.clock).toBe('01:01');
		expect(view.clockLabel).toBe('Time elapsed');
	});
});
