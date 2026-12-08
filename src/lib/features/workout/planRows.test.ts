import { describe, expect, it } from 'vitest';
import { buildTimeline } from '#lib/engine/buildTimeline.ts';
import { segmentAt } from '#lib/engine/timeline.ts';
import { enrichWorkout } from '#lib/model/enrichWorkout.ts';
import { sampleExercises } from '#lib/model/sampleExercises.ts';
import { sampleWorkouts } from '#lib/model/sampleWorkouts.ts';
import { planFocus, planRows, type PlanRow } from './planRows';

const PREP_MS = 10_000;

function sample(id: string) {
	const workout = sampleWorkouts.find((candidate) => candidate.id === id);
	if (!workout) throw new Error(`No sample ${id}`);
	const result = enrichWorkout(workout, sampleExercises);
	if (!result.ok) throw new Error(result.problems.join('\n'));
	const timeline = buildTimeline(result.enriched);
	return { rows: planRows(result.enriched, timeline), timeline };
}

function times(rows: PlanRow[]): string[] {
	return rows.map((row) => row.time);
}

describe('planRows', () => {
	it('lists every EMOM minute with its start time after the prep', () => {
		const { rows } = sample('sample-emom');

		expect(rows).toHaveLength(9);
		expect(rows[0]).toMatchObject({ time: '00:00', label: 'Two-hand swing ×15 · 24 kg' });
		expect(rows[1]).toMatchObject({ time: '01:00', label: 'Goblet squat ×10 · 16 kg' });
	});

	it('has no rows for the rests between Tabata blocks', () => {
		const { rows } = sample('sample-tabata');

		expect(times(rows)).toEqual([
			'00:00',
			'00:30',
			'01:00',
			'01:30',
			'02:00',
			'02:30',
			'03:00',
			'03:30'
		]);
	});

	it('makes one row of a per-side hold', () => {
		const { rows } = sample('sample-mobility');

		expect(rows.map((row) => `${row.time} ${row.label}`)).toEqual([
			'00:00 Couch stretch 60 s / side',
			'02:00 Pigeon 45 s / side'
		]);
	});
});

describe('planFocus', () => {
	it('points at the next block, as up next, during the prep', () => {
		const { rows } = sample('sample-tabata');

		expect(planFocus(rows, 0)).toEqual({ index: 0, upNext: true });
	});

	it('points at the running block during work', () => {
		const { rows, timeline } = sample('sample-tabata');
		const { segmentIndex } = segmentAt(timeline, PREP_MS + 35_000);

		expect(planFocus(rows, segmentIndex)).toEqual({ index: 1, upNext: false });
	});

	it('points at the next block, as up next, during a rest', () => {
		const { rows, timeline } = sample('sample-tabata');
		const { segmentIndex } = segmentAt(timeline, PREP_MS + 25_000);

		expect(planFocus(rows, segmentIndex)).toEqual({ index: 1, upNext: true });
	});

	it('keeps the same row through both sides of a hold', () => {
		const { rows, timeline } = sample('sample-mobility');
		const right = segmentAt(timeline, PREP_MS + 90_000).segmentIndex;

		expect(planFocus(rows, right)).toEqual({ index: 0, upNext: false });
	});
});
