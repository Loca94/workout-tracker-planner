import { describe, expect, it } from 'vitest';
import { effectiveMuscles, exerciseSchema, findVariation, type Exercise } from './exercise';

const halo: Exercise = {
	id: 'halo',
	name: 'Halo',
	category: 'kettlebell',
	defaultLoadKg: 12,
	muscles: { primary: ['shoulders'], secondary: ['grip', 'core'] },
	variations: [
		{ id: 'halo', name: 'Halo', perSide: false, tips: ['Keep the bell close to your head'] },
		{
			id: 'squat-halo',
			name: 'Squat halo',
			perSide: false,
			addsMuscles: { primary: ['quads', 'glutes'] }
		},
		{
			id: 'half-kneeling-rotation-halo',
			name: 'Half-kneeling halo with rotation',
			perSide: true,
			addsMuscles: { primary: ['core'], secondary: ['hips'] }
		},
		{ id: 'kneeling-halo', name: 'Kneeling halo', perSide: false }
	],
	defaultVariationId: 'halo'
};

function firstError(input: unknown): string | undefined {
	return exerciseSchema.safeParse(input).error?.issues[0].message;
}

describe('exerciseSchema', () => {
	it('accepts a halo with four variations', () => {
		expect(exerciseSchema.safeParse(halo).success).toBe(true);
	});

	it('trims names', () => {
		const parsed = exerciseSchema.parse({ ...halo, name: '  Halo  ' });

		expect(parsed.name).toBe('Halo');
	});

	it('rejects an empty name', () => {
		expect(firstError({ ...halo, name: '   ' })).toBe('Name is required');
	});

	it('rejects a name longer than 60 characters', () => {
		expect(firstError({ ...halo, name: 'x'.repeat(61) })).toBe(
			'Name must be 60 characters or fewer'
		);
	});

	it('rejects an exercise without variations', () => {
		expect(firstError({ ...halo, variations: [] })).toBe(
			'An exercise needs at least one variation'
		);
	});

	it('rejects a default variation that is not one of its own', () => {
		expect(firstError({ ...halo, defaultVariationId: 'goblet-squat' })).toBe(
			'The default variation must be one of the exercise’s variations'
		);
	});

	it('rejects two variations with the same id', () => {
		const duplicated = { ...halo, variations: [halo.variations[0], halo.variations[0]] };

		expect(firstError(duplicated)).toBe('Two variations have the same id');
	});

	it('rejects a negative or too heavy default load', () => {
		expect(firstError({ ...halo, defaultLoadKg: -1 })).toBe('Load cannot be negative');
		expect(firstError({ ...halo, defaultLoadKg: 201 })).toBe('Load must be 200 kg or less');
	});

	it('rejects an unknown category', () => {
		expect(exerciseSchema.safeParse({ ...halo, category: 'cardio' }).success).toBe(false);
	});

	it('trims the guide', () => {
		const parsed = exerciseSchema.parse({
			...halo,
			howTo: '  Circle the bell around your head  ',
			avoid: ['  Arching the lower back  ']
		});

		expect(parsed.howTo).toBe('Circle the bell around your head');
		expect(parsed.avoid).toEqual(['Arching the lower back']);
	});

	it('rejects an empty how to, tip or line to avoid', () => {
		expect(firstError({ ...halo, howTo: '  ' })).toBe('How to cannot be empty');
		expect(firstError({ ...halo, tips: [' '] })).toBe('A tip cannot be empty');
		expect(firstError({ ...halo, avoid: [''] })).toBe('A line to avoid cannot be empty');
	});

	it('rejects a how to longer than 500 characters', () => {
		expect(firstError({ ...halo, howTo: 'x'.repeat(501) })).toBe(
			'How to must be 500 characters or fewer'
		);
	});

	it('rejects a tip or line to avoid longer than 120 characters', () => {
		const long = 'x'.repeat(121);

		expect(firstError({ ...halo, tips: [long] })).toBe('A tip must be 120 characters or fewer');
		expect(firstError({ ...halo, avoid: [long] })).toBe(
			'A line to avoid must be 120 characters or fewer'
		);
	});

	it('checks the guide of each variation too', () => {
		const variations = [{ ...halo.variations[0], avoid: [' '] }, ...halo.variations.slice(1)];

		expect(firstError({ ...halo, variations })).toBe('A line to avoid cannot be empty');
	});
});

describe('findVariation', () => {
	it('finds a variation by id', () => {
		expect(findVariation(halo, 'kneeling-halo')?.name).toBe('Kneeling halo');
	});

	it('returns undefined for a variation of another exercise', () => {
		expect(findVariation(halo, 'one-arm-swing')).toBeUndefined();
	});
});

describe('effectiveMuscles', () => {
	it('is the exercise muscles for a variation that adds nothing', () => {
		expect(effectiveMuscles(halo, 'halo')).toEqual(halo.muscles);
	});

	it('adds the legs for a squat halo', () => {
		expect(effectiveMuscles(halo, 'squat-halo')).toEqual({
			primary: ['shoulders', 'glutes', 'quads'],
			secondary: ['grip', 'core']
		});
	});

	it('promotes core to primary for the half-kneeling halo with rotation', () => {
		expect(effectiveMuscles(halo, 'half-kneeling-rotation-halo')).toEqual({
			primary: ['shoulders', 'core'],
			secondary: ['grip', 'hips']
		});
	});

	it('throws for a variation that does not belong to the exercise', () => {
		expect(() => effectiveMuscles(halo, 'one-arm-swing')).toThrow(
			'Variation "one-arm-swing" does not belong to exercise "halo"'
		);
	});
});
