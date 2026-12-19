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

	it('trims the guide', () => {
		const parsed = exerciseSchema.parse({
			...halo,
			howTo: '  Circle the bell around your head  ',
			avoid: ['  Arching the lower back  ']
		});

		expect(parsed.howTo).toBe('Circle the bell around your head');
		expect(parsed.avoid).toEqual(['Arching the lower back']);
	});

	it('rejects values outside the limits', () => {
		const long = 'x'.repeat(121);
		const cases: [Record<string, unknown>, string][] = [
			[{ name: '   ' }, 'Name is required'],
			[{ name: 'x'.repeat(61) }, 'Name must be 60 characters or fewer'],
			[{ defaultLoadKg: -1 }, 'Load cannot be negative'],
			[{ defaultLoadKg: 201 }, 'Load must be 200 kg or less'],
			[{ howTo: '  ' }, 'How to cannot be empty'],
			[{ howTo: 'x'.repeat(501) }, 'How to must be 500 characters or fewer'],
			[{ tips: [' '] }, 'A tip cannot be empty'],
			[{ tips: [long] }, 'A tip must be 120 characters or fewer'],
			[{ avoid: [''] }, 'A line to avoid cannot be empty'],
			[{ avoid: [long] }, 'A line to avoid must be 120 characters or fewer']
		];

		for (const [change, message] of cases) {
			expect(firstError({ ...halo, ...change })).toBe(message);
		}
		expect(exerciseSchema.safeParse({ ...halo, category: 'cardio' }).success).toBe(false);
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
	it('adds the legs for a squat halo', () => {
		expect(effectiveMuscles(halo, 'squat-halo')).toEqual({
			primary: ['shoulders', 'glutes', 'quads'],
			secondary: ['grip', 'core']
		});
	});

	it('throws for a variation that does not belong to the exercise', () => {
		expect(() => effectiveMuscles(halo, 'one-arm-swing')).toThrow(
			'Variation "one-arm-swing" does not belong to exercise "halo"'
		);
	});
});
