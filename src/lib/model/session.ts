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

const resultSchema = z.discriminatedUnion('kind', [
	z.object({
		kind: z.literal('rounds'),
		roundDurationsMs: z.array(msSchema),
		extraReps: z.number().int().min(0)
	}),
	z.object({
		kind: z.literal('intervals'),
		completedIntervals: z.number().int().min(0)
	})
]);

export const sessionSchema = z.object({
	id: idSchema,
	/** A copy, so history stays true after the workout or its exercises change. */
	played: z.object({ workout: workoutSchema, items: z.array(playedItemSchema) }),
	startedAt: msSchema,
	endedAt: msSchema,
	activeMs: msSchema,
	status: z.enum(['completed', 'abandoned']),
	result: resultSchema
});

export type Session = z.infer<typeof sessionSchema>;
