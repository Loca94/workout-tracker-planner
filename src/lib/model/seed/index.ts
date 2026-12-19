import type { Exercise } from '#lib/model/exercise.ts';
import { bodyweightExercises } from './bodyweight';
import { comboExercises } from './combos';
import { kettlebellExercises } from './kettlebell';
import { mobilityExercises } from './mobility';

// Never change a released id: installed databases would add it again as new.
export const seedExercises: Exercise[] = [
	...kettlebellExercises,
	...comboExercises,
	...bodyweightExercises,
	...mobilityExercises
];
