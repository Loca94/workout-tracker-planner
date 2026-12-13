import { describe, expect, it } from 'vitest';
import type { Exercise } from '#lib/model/exercise.ts';
import {
	draftFromExercise,
	draftMuscles,
	emptyDraft,
	emptyVariationDraft,
	exerciseFromDraft
} from './exerciseDraft';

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
		{
			id: 'squat-halo',
			name: 'Squat halo',
			perSide: false,
			tips: ['Sit between your heels'],
			addsMuscles: { primary: ['quads'], secondary: ['glutes'] }
		}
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

describe('variations in the draft', () => {
	it('adds a new variation with its guide and extra muscles', () => {
		const draft = draftFromExercise(halo);
		const added = {
			...emptyVariationDraft('v1'),
			name: 'Standing halo',
			perSide: true,
			howTo: 'Stand tall.',
			avoid: ['Leaning back', ''],
			addsMuscles: { ...emptyVariationDraft('v1').addsMuscles, core: 'primary' as const }
		};
		draft.variations.push(added);

		expect(exerciseFromDraft(draft, halo, idsFrom()).variations[2]).toEqual({
			id: 'v1',
			name: 'Standing halo',
			perSide: true,
			howTo: 'Stand tall.',
			tips: undefined,
			avoid: ['Leaning back'],
			addsMuscles: { primary: ['core'] }
		});
	});

	it('removes a variation and changes the default', () => {
		const draft = draftFromExercise(halo);
		draft.variations = draft.variations.filter((variation) => variation.id !== 'halo');
		draft.defaultVariationId = 'squat-halo';

		const exercise = exerciseFromDraft(draft, halo, idsFrom());

		expect(exercise.variations.map((variation) => variation.id)).toEqual(['squat-halo']);
		expect(exercise.defaultVariationId).toBe('squat-halo');
	});

	it('keeps a renamed default variation’s new name when the exercise is renamed too', () => {
		const draft = { ...draftFromExercise(halo), name: 'Bell halo' };
		draft.variations[0].name = 'Standard halo';

		expect(exerciseFromDraft(draft, halo, idsFrom()).variations[0].name).toBe('Standard halo');
	});

	it('drops the extra muscles when a variation adds none', () => {
		const draft = draftFromExercise(halo);
		draft.variations[1].addsMuscles.quads = 'none';
		draft.variations[1].addsMuscles.glutes = 'none';

		expect(exerciseFromDraft(draft, halo, idsFrom()).variations[1].addsMuscles).toBeUndefined();
	});

	it('previews the exercise’s muscles plus the variation’s, as edited', () => {
		const draft = draftFromExercise(halo);
		draft.muscles.chest = 'secondary';

		expect(draftMuscles(draft, draft.variations[1])).toEqual({
			primary: ['shoulders', 'quads'],
			secondary: ['chest', 'grip', 'core', 'glutes']
		});
	});
});
