import { describe, expect, it } from 'vitest';
import { sessionSchema, type Session } from '#lib/model/session.ts';
import { withLoad } from './sessionEdits';

const item = {
	kind: 'reps' as const,
	exerciseId: 'halo',
	variationId: 'halo',
	exerciseName: 'Halo',
	variationName: 'Halo',
	muscles: { primary: [], secondary: [] },
	reps: 5,
	loadKg: 12,
	perSide: false
};

const session: Session = {
	id: 's',
	played: {
		workout: {
			id: 'w',
			name: 'Halos',
			mode: 'amrap',
			config: { durationSec: 600 },
			items: [item]
		},
		items: [item]
	},
	startedAt: 0,
	endedAt: 1,
	activeMs: 1,
	status: 'completed',
	result: { kind: 'rounds', roundDurationsMs: [], extraReps: 0 }
};

describe('withLoad', () => {
	it('corrects what was lifted and leaves the planned workout alone', () => {
		const changed = sessionSchema.parse(withLoad(session, 0, 16));

		expect(changed.played.items[0].loadKg).toBe(16);
		expect(changed.played.workout.items[0].loadKg).toBe(12);
	});

	it('stores 0 kg as no load', () => {
		expect(withLoad(session, 0, 0).played.items[0].loadKg).toBeUndefined();
	});
});
