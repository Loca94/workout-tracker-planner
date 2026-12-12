import { z } from 'zod';
import { idSchema, loadKgSchema, nameSchema } from './fields';
import { mergeMuscles, muscleAdditionsSchema, musclesSchema, type Muscles } from './muscles';

export const EXERCISE_CATEGORIES = ['kettlebell', 'mobility', 'bodyweight'] as const;

export type ExerciseCategory = (typeof EXERCISE_CATEGORIES)[number];

const howToSchema = z
	.string()
	.trim()
	.min(1, 'How to cannot be empty')
	.max(500, 'How to must be 500 characters or fewer');

const tipSchema = z
	.string()
	.trim()
	.min(1, 'A tip cannot be empty')
	.max(120, 'A tip must be 120 characters or fewer');

const avoidSchema = z
	.string()
	.trim()
	.min(1, 'A line to avoid cannot be empty')
	.max(120, 'A line to avoid must be 120 characters or fewer');

// An exercise and each of its variations have the same guide fields.
const guideFields = {
	howTo: howToSchema.optional(),
	tips: z.array(tipSchema).optional(),
	avoid: z.array(avoidSchema).optional()
};

export const variationSchema = z.object({
	id: idSchema,
	name: nameSchema,
	perSide: z.boolean(),
	...guideFields,
	addsMuscles: muscleAdditionsSchema.optional()
});

export type Variation = z.infer<typeof variationSchema>;

export const exerciseSchema = z
	.object({
		id: idSchema,
		name: nameSchema,
		category: z.enum(EXERCISE_CATEGORIES),
		defaultLoadKg: loadKgSchema.optional(),
		...guideFields,
		muscles: musclesSchema,
		variations: z.array(variationSchema).min(1, 'An exercise needs at least one variation'),
		defaultVariationId: idSchema
	})
	.superRefine((exercise, ctx) => {
		const ids = exercise.variations.map((variation) => variation.id);

		if (new Set(ids).size !== ids.length) {
			ctx.addIssue({
				code: 'custom',
				message: 'Two variations have the same id',
				path: ['variations']
			});
		}

		if (!ids.includes(exercise.defaultVariationId)) {
			ctx.addIssue({
				code: 'custom',
				message: 'The default variation must be one of the exercise’s variations',
				path: ['defaultVariationId']
			});
		}
	});

export type Exercise = z.infer<typeof exerciseSchema>;

export function findVariation(exercise: Exercise, variationId: string): Variation | undefined {
	return exercise.variations.find((variation) => variation.id === variationId);
}

/** Throws on an unknown variation: workouts are validated before this is called, so it's a bug. */
export function effectiveMuscles(exercise: Exercise, variationId: string): Muscles {
	const variation = findVariation(exercise, variationId);

	if (!variation) {
		throw new Error(`Variation "${variationId}" does not belong to exercise "${exercise.id}"`);
	}

	return mergeMuscles(exercise.muscles, variation.addsMuscles);
}
