import type { Exercise, Variation } from './exercise';

export type ExerciseGuide = {
	howTo: string[];
	tips: string[];
	avoid: string[];
};

/** The exercise's guide first, then what the variation adds. */
export function exerciseGuide(exercise: Exercise, variation: Variation): ExerciseGuide {
	return {
		howTo: [exercise.howTo, variation.howTo].filter((text) => text !== undefined),
		tips: [...(exercise.tips ?? []), ...(variation.tips ?? [])],
		avoid: [...(exercise.avoid ?? []), ...(variation.avoid ?? [])]
	};
}
