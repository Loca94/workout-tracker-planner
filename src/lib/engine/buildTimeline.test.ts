import { describe, expect, it } from 'vitest';
import { enrichWorkout, type EnrichedWorkout } from '#lib/model/enrichWorkout.ts';
import { seedExercises } from '#lib/model/seed/index.ts';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import { buildTimeline } from './buildTimeline';

function enrichedSample(id: string): EnrichedWorkout {
	const workout = seedWorkouts.find((sample) => sample.id === id);
	if (!workout) throw new Error(`No sample workout "${id}"`);

	const result = enrichWorkout(workout, seedExercises);
	if (!result.ok) throw new Error(result.problems.join('\n'));

	return result.enriched;
}

describe('buildTimeline', () => {
	const emom = enrichedSample('sample-emom');

	it('starts with a 10-second prep by default', () => {
		const timeline = buildTimeline(emom);

		expect(timeline.segments[0]).toEqual({
			startMs: 0,
			endMs: 10_000,
			kind: 'prep'
		});
	});

	it('shifts the workout segments to after the prep', () => {
		const timeline = buildTimeline(emom);

		expect(timeline.segments[1]).toEqual({
			startMs: 10_000,
			endMs: 70_000,
			kind: 'work',
			itemIndex: 0
		});
	});

	it('sets the total to prep plus every interval', () => {
		expect(buildTimeline(emom).totalMs).toBe(10_000 + 9 * 60_000);
	});

	it('uses a custom prep length', () => {
		const timeline = buildTimeline(emom, { prepSec: 5 });

		expect(timeline.segments[0].endMs).toBe(5_000);
		expect(timeline.totalMs).toBe(5_000 + 9 * 60_000);
	});

	it('leaves out the alerts that are switched off', () => {
		const all = buildTimeline(emom).alerts;
		const timeline = buildTimeline(emom, { disabledAlerts: ['halfway', 'tick'] });

		expect(all.some((alert) => alert.type === 'tick')).toBe(true);
		expect(timeline.alerts.length).toBeGreaterThan(0);
		expect(timeline.alerts.map((alert) => alert.type)).not.toContain('tick');
		expect(timeline.alerts.map((alert) => alert.type)).not.toContain('halfway');
	});

	it('leaves out the prep when it is 0', () => {
		const timeline = buildTimeline(emom, { prepSec: 0 });

		expect(timeline.segments[0].kind).toBe('work');
		expect(timeline.segments[0].startMs).toBe(0);
		expect(timeline.segments).toHaveLength(9);
	});

	it('fills in the alerts, ending with end at the total time', () => {
		const timeline = buildTimeline(emom);

		expect(timeline.alerts.length).toBeGreaterThan(0);
		expect(timeline.alerts.at(-1)).toMatchObject({ type: 'end', atMs: timeline.totalMs });
	});

	it('builds an AMRAP as prep plus one 20-minute work segment', () => {
		const timeline = buildTimeline(enrichedSample('sample-amrap'));

		expect(timeline.segments).toEqual([
			{ startMs: 0, endMs: 10_000, kind: 'prep' },
			{ startMs: 10_000, endMs: 1_210_000, kind: 'work' }
		]);
		expect(timeline.totalMs).toBe(1_210_000);
	});

	it('builds the Tabata sample: prep, then 8 work blocks and 7 rests', () => {
		const timeline = buildTimeline(enrichedSample('sample-tabata'));

		expect(timeline.segments).toHaveLength(1 + 15);
		expect(timeline.totalMs).toBe(10_000 + 8 * 20_000 + 7 * 10_000);
	});

	it('builds the mobility flow with each hold split into left and right', () => {
		const timeline = buildTimeline(enrichedSample('sample-mobility'));

		expect(timeline.segments.map((segment) => [segment.kind, segment.side])).toEqual([
			['prep', undefined],
			['work', 'L'],
			['work', 'R'],
			['work', 'L'],
			['work', 'R']
		]);
		expect(timeline.totalMs).toBe(10_000 + 2 * 60_000 + 2 * 45_000);
	});
});
