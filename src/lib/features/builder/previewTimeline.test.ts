import { describe, expect, it } from 'vitest';
import { seedExercises } from '#lib/model/seed/index.ts';
import { newRow } from './rowDraft';
import { previewTimeline } from './previewTimeline';
import { emptyDraft, type WorkoutDraft } from './workoutDraft';

function draftWithSwing(): WorkoutDraft {
	const swing = seedExercises.find((exercise) => exercise.id === 'swing')!;
	return { ...emptyDraft(), rows: [newRow(swing)] };
}

describe('previewTimeline', () => {
	it('shows an unnamed draft as soon as it has an exercise, without the get-ready time', () => {
		expect(previewTimeline(emptyDraft(), seedExercises)).toBeUndefined();

		const preview = previewTimeline(draftWithSwing(), seedExercises);

		expect(preview).toMatchObject({ ok: true, timeline: { totalMs: 600_000 } });
	});

	it('names the problem instead of drawing a hold that overflows its interval', () => {
		const draft = draftWithSwing();
		draft.rows[0]!.kind = 'hold';
		draft.rows[0]!.holdSec = 90;

		expect(previewTimeline(draft, seedExercises)).toEqual({
			ok: false,
			problem: 'Row 1: the hold takes 90s but the interval is 60s'
		});
	});
});
