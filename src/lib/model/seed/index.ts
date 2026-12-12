import type { Exercise } from '#lib/model/exercise.ts';
import { bodyweightExercises } from './bodyweight';
import { comboExercises } from './combos';
import { kettlebellExercises } from './kettlebell';
import { mobilityExercises } from './mobility';

/** The starter library. Ids are stable: the database uses them to add only what's new. */
export const seedExercises: Exercise[] = [
	...kettlebellExercises,
	...comboExercises,
	...bodyweightExercises,
	...mobilityExercises
];
