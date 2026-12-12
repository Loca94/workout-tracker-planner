import { describe, expect, it } from 'vitest';
import type { Exercise } from '#lib/model/exercise.ts';
import { draftFromExercise, emptyDraft, exerciseFromDraft } from './exerciseDraft';

const halo: Exercise = {
	id: 'halo',
	name: 'Halo',
	category: 'kettlebell',
	defaultLoadKg: 12,
	howTo: 'Circle the bell around your head.',
	tips: ['Keep the bell close to your head'],
	muscles: { primary: ['shoulders'], secondary: ['grip', 'core'] },
	variations: [
		{ id: 'halo', name: 'Halo', perSide: false },
		{ id: 'squat-halo', name: 'Squat halo', perSide: false }
	],
	defaultVariationId: 'halo'
};

function idsFrom(...ids: string[]): () => string {
	return () => ids.shift()!;
}

describe('draftFromExercise and exerciseFromDraft', () => {
	it('give back the same exercise when nothing changes', () => {
		expect(exerciseFromDraft(draftFromExercise(halo), halo, idsFrom())).toEqual({
			...halo,
			avoid: undefined
		});
	});

	it('turn muscles into one role per group and back', () => {
		const draft = draftFromExercise(halo);

		expect(draft.muscles.shoulders).toBe('primary');
		expect(draft.muscles.core).toBe('secondary');
		expect(draft.muscles.quads).toBe('none');

		draft.muscles.quads = 'primary';
		draft.muscles.grip = 'none';

		expect(exerciseFromDraft(draft, halo, idsFrom()).muscles).toEqual({
			primary: ['shoulders', 'quads'],
			secondary: ['core']
		});
	});
});

describe('exerciseFromDraft', () => {
	it('gives a new exercise random ids and one variation named like it', () => {
		const draft = { ...emptyDraft(), name: 'Bear crawl', perSide: true };

		expect(exerciseFromDraft(draft, undefined, idsFrom('v1', 'e1'))).toMatchObject({
			id: 'e1',
			name: 'Bear crawl',
			variations: [{ id: 'v1', name: 'Bear crawl', perSide: true }],
			defaultVariationId: 'v1'
		});
	});

	it('drops blank tips and lines to avoid, and an empty how to', () => {
		const draft = {
			...draftFromExercise(halo),
			howTo: '  ',
			tips: ['Ribs down', ' '],
			avoid: ['']
		};
		const exercise = exerciseFromDraft(draft, halo, idsFrom());

		expect(exercise.howTo).toBeUndefined();
		expect(exercise.tips).toEqual(['Ribs down']);
		expect(exercise.avoid).toBeUndefined();
	});

	it('renames the default variation when it was named like the exercise', () => {
		const draft = { ...draftFromExercise(halo), name: 'Bell halo' };

		expect(exerciseFromDraft(draft, halo, idsFrom()).variations.map((v) => v.name)).toEqual([
			'Bell halo',
			'Squat halo'
		]);
	});

	it('keeps a default variation with its own name', () => {
		const swing: Exercise = {
			...halo,
			id: 'swing',
			name: 'Swing',
			variations: [{ id: 'two-hand-swing', name: 'Two-hand swing', perSide: false }],
			defaultVariationId: 'two-hand-swing'
		};
		const draft = { ...draftFromExercise(swing), name: 'Kettlebell swing' };

		expect(exerciseFromDraft(draft, swing, idsFrom()).variations[0].name).toBe('Two-hand swing');
	});

	it('clears the default load when the field is emptied', () => {
		const draft = { ...draftFromExercise(halo), defaultLoadKg: undefined };

		expect(exerciseFromDraft(draft, halo, idsFrom()).defaultLoadKg).toBeUndefined();
	});
});
