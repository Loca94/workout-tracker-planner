import type { Exercise, ExerciseCategory } from '#lib/model/exercise.ts';
import { MUSCLE_GROUPS, type MuscleGroup, type Muscles } from '#lib/model/muscles.ts';

export type MuscleRole = 'none' | 'secondary' | 'primary';

/** What the exercise form edits: plain values that inputs can bind to. */
export type ExerciseDraft = {
	name: string;
	category: ExerciseCategory;
	defaultLoadKg: number | undefined;
	howTo: string;
	tips: string[];
	avoid: string[];
	muscles: Record<MuscleGroup, MuscleRole>;
	/** Only asked on a new exercise: it sets the first variation. */
	perSide: boolean;
};

export function emptyDraft(): ExerciseDraft {
	return {
		name: '',
		category: 'kettlebell',
		defaultLoadKg: undefined,
		howTo: '',
		tips: [],
		avoid: [],
		muscles: musclesToRoles({ primary: [], secondary: [] }),
		perSide: false
	};
}

export function draftFromExercise(exercise: Exercise): ExerciseDraft {
	return {
		name: exercise.name,
		category: exercise.category,
		defaultLoadKg: exercise.defaultLoadKg,
		howTo: exercise.howTo ?? '',
		tips: [...(exercise.tips ?? [])],
		avoid: [...(exercise.avoid ?? [])],
		muscles: musclesToRoles(exercise.muscles),
		perSide: false
	};
}

/**
 * Builds the exercise to save. A new exercise gets one variation named like it.
 * Editing keeps the variations, and renames the default one when it was named like the exercise.
 */
export function exerciseFromDraft(
	draft: ExerciseDraft,
	original: Exercise | undefined,
	newId: () => string
): Exercise {
	const fields = {
		name: draft.name,
		category: draft.category,
		defaultLoadKg: draft.defaultLoadKg,
		howTo: draft.howTo.trim() === '' ? undefined : draft.howTo,
		tips: withoutBlankLines(draft.tips),
		avoid: withoutBlankLines(draft.avoid),
		muscles: rolesToMuscles(draft.muscles)
	};

	if (!original) {
		const variationId = newId();
		return {
			id: newId(),
			...fields,
			variations: [{ id: variationId, name: draft.name, perSide: draft.perSide }],
			defaultVariationId: variationId
		};
	}

	const variations = original.variations.map((variation) =>
		variation.id === original.defaultVariationId && variation.name === original.name
			? { ...variation, name: draft.name }
			: variation
	);

	return { ...original, ...fields, variations };
}

function withoutBlankLines(lines: string[]): string[] | undefined {
	const kept = lines.filter((line) => line.trim() !== '');
	return kept.length > 0 ? kept : undefined;
}

function musclesToRoles(muscles: Muscles): Record<MuscleGroup, MuscleRole> {
	const roles = {} as Record<MuscleGroup, MuscleRole>;

	for (const group of MUSCLE_GROUPS) {
		if (muscles.primary.includes(group)) roles[group] = 'primary';
		else if (muscles.secondary.includes(group)) roles[group] = 'secondary';
		else roles[group] = 'none';
	}

	return roles;
}

function rolesToMuscles(roles: Record<MuscleGroup, MuscleRole>): Muscles {
	return {
		primary: MUSCLE_GROUPS.filter((group) => roles[group] === 'primary'),
		secondary: MUSCLE_GROUPS.filter((group) => roles[group] === 'secondary')
	};
}
