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
	addsMuscles: Record<MuscleGroup, MuscleRole>;
};

export type ExerciseDraft = {
	name: string;
	category: ExerciseCategory;
	defaultLoadKg: number | undefined;
	howTo: string;
	tips: string[];
	avoid: string[];
	muscles: Record<MuscleGroup, MuscleRole>;
	perSide: boolean;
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

export function draftMuscles(draft: ExerciseDraft, variation: VariationDraft): Muscles {
	return mergeMuscles(rolesToMuscles(draft.muscles), rolesToAdditions(variation.addsMuscles));
}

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
		const named = isDefaultStillNamedAfterExercise(variation, original)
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

function isDefaultStillNamedAfterExercise(variation: VariationDraft, original: Exercise): boolean {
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

export function rolesToMuscles(roles: Record<MuscleGroup, MuscleRole>): Muscles {
	return {
		primary: MUSCLE_GROUPS.filter((group) => roles[group] === 'primary'),
		secondary: MUSCLE_GROUPS.filter((group) => roles[group] === 'secondary')
	};
}

function rolesToAdditions(roles: Record<MuscleGroup, MuscleRole>): MuscleAdditions | undefined {
	const { primary, secondary } = rolesToMuscles(roles);
	const additions: MuscleAdditions = {};

	if (primary.length > 0) additions.primary = primary;
	if (secondary.length > 0) additions.secondary = secondary;

	return primary.length + secondary.length > 0 ? additions : undefined;
}
