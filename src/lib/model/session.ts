import { z } from 'zod';
import { idSchema } from './fields';
import { musclesSchema } from './muscles';
import { holdItemSchema, repsItemSchema, workoutSchema } from './workout';

const namesAndMuscles = {
	exerciseName: z.string(),
	variationName: z.string(),
	muscles: musclesSchema
};

const playedItemSchema = z.discriminatedUnion('kind', [
	repsItemSchema.extend(namesAndMuscles),
	holdItemSchema.extend(namesAndMuscles)
]);

const msSchema = z.number().min(0);

export const RPE_VALUES = [1, 2, 3, 4, 5];
export const NOTES_MAX_LENGTH = 500;

const resultSchema = z.discriminatedUnion('kind', [
	z.object({
		kind: z.literal('rounds'),
		roundDurationsMs: z.array(msSchema),
		extraReps: z.number().int().min(0)
	}),
	z.object({
		kind: z.literal('intervals'),
		completedIntervals: z.number().int().min(0),
		/** Positions in the workout, from 0. They aren't part of `completedIntervals`. */
		skippedIntervals: z.array(z.number().int().min(0)).optional()
	})
]);

export const sessionSchema = z.object({
	id: idSchema,
	/**
	 * A copy, so history stays true after the workout or its exercises change. The items hold what was
	 * lifted and can be corrected; the workout stays as planned.
	 */
	played: z.object({ workout: workoutSchema, items: z.array(playedItemSchema) }),
	startedAt: msSchema,
	endedAt: msSchema,
	activeMs: msSchema,
	status: z.enum(['completed', 'abandoned']),
	result: resultSchema,
	rpe: z
		.number()
		.int()
		.min(Math.min(...RPE_VALUES))
		.max(Math.max(...RPE_VALUES))
		.optional(),
	notes: z
		.string()
		.trim()
		.max(NOTES_MAX_LENGTH, `Notes must be ${NOTES_MAX_LENGTH} characters or fewer`)
		.optional()
});

export type Session = z.infer<typeof sessionSchema>;
