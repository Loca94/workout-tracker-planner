import type { Exercise, ExerciseCategory, Variation } from '#lib/model/exercise.ts';
import {
	MUSCLE_GROUPS,
	mergeMuscles,
	type MuscleAdditions,
	type MuscleGroup,
	type Muscles
} from '#lib/model/muscles.ts';

export type MuscleRole = 'none' | 'secondary' | 'primary';

export type VariationDraft = {
	id: string;
	name: string;
	perSide: boolean;
	howTo: string;
	tips: string[];
	avoid: string[];
	/** What the variation trains on top of the exercise's muscles. */
	addsMuscles: Record<MuscleGroup, MuscleRole>;
};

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
	/** Empty on a new exercise, which gets one variation when it's saved. */
	variations: VariationDraft[];
	defaultVariationId: string;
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
		perSide: false,
		variations: [],
		defaultVariationId: ''
	};
}

export function emptyVariationDraft(id: string): VariationDraft {
	return {
		id,
		name: '',
		perSide: false,
		howTo: '',
		tips: [],
		avoid: [],
		addsMuscles: musclesToRoles({ primary: [], secondary: [] })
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
		perSide: false,
		variations: exercise.variations.map(variationDraftFrom),
		defaultVariationId: exercise.defaultVariationId
	};
}

function variationDraftFrom(variation: Variation): VariationDraft {
	return {
		id: variation.id,
		name: variation.name,
		perSide: variation.perSide,
		howTo: variation.howTo ?? '',
		tips: [...(variation.tips ?? [])],
		avoid: [...(variation.avoid ?? [])],
		addsMuscles: musclesToRoles({
			primary: variation.addsMuscles?.primary ?? [],
			secondary: variation.addsMuscles?.secondary ?? []
		})
	};
}

/** The muscles a variation draft trains: the exercise's, plus what the variation adds. */
export function draftMuscles(draft: ExerciseDraft, variation: VariationDraft): Muscles {
	return mergeMuscles(rolesToMuscles(draft.muscles), rolesToAdditions(variation.addsMuscles));
}

/**
 * Builds the exercise to save. A new exercise gets one variation named like it.
 * Renaming an exercise also renames its default variation when the two names were equal.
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

	const variations = draft.variations.map((variation) => {
		const named = keepsExerciseName(variation, original)
			? { ...variation, name: draft.name }
			: variation;
		return variationFromDraft(named);
	});

	return {
		...original,
		...fields,
		variations,
		defaultVariationId: draft.defaultVariationId
	};
}

/** True for the default variation while it's still named like the stored exercise. */
function keepsExerciseName(variation: VariationDraft, original: Exercise): boolean {
	return variation.id === original.defaultVariationId && variation.name === original.name;
}

function variationFromDraft(draft: VariationDraft): Variation {
	return {
		id: draft.id,
		name: draft.name,
		perSide: draft.perSide,
		howTo: draft.howTo.trim() === '' ? undefined : draft.howTo,
		tips: withoutBlankLines(draft.tips),
		avoid: withoutBlankLines(draft.avoid),
		addsMuscles: rolesToAdditions(draft.addsMuscles)
	};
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

/** Leaves out an empty list, and returns undefined when the variation adds nothing. */
function rolesToAdditions(roles: Record<MuscleGroup, MuscleRole>): MuscleAdditions | undefined {
	const { primary, secondary } = rolesToMuscles(roles);
	const additions: MuscleAdditions = {};

	if (primary.length > 0) additions.primary = primary;
	if (secondary.length > 0) additions.secondary = secondary;

	return primary.length + secondary.length > 0 ? additions : undefined;
}
