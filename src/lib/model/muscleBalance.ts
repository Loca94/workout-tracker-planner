import { effectiveMuscles, findVariation, type Exercise } from './exercise';
import { MUSCLE_GROUPS, type MuscleGroup, type Muscles } from './muscles';
import type { WorkoutItem } from './workout';

const PRIMARY_SCORE = 1;
const SECONDARY_SCORE = 0.5;
const COVERED_SCORE = 1;
const MAX_FOCUS_AREAS = 3;

const UPPER_BODY_GROUPS: MuscleGroup[] = [
	'shoulders',
	'chest',
	'upper-back',
	'lats',
	'biceps',
	'triceps'
];
const LEG_GROUPS = ['glutes', 'quads', 'hamstrings', 'calves'] as const;

type LegGroup = (typeof LEG_GROUPS)[number];

export type FocusArea = 'legs' | Exclude<MuscleGroup, LegGroup>;

export type MuscleScore = { group: MuscleGroup; primary: number; secondary: number };

export type MuscleWork = { muscles: Muscles; sets: number };

export type MuscleBalance = {
	/** The areas trained the most, strongest first. */
	focus: 'full-body' | FocusArea[];
	trained: MuscleScore[];
	untrained: MuscleGroup[];
};

type Item = Pick<WorkoutItem, 'exerciseId' | 'variationId'>;

/** Reps and time don't count: each item scores once for every muscle group it works. */
export function muscleBalance(items: Item[], exercises: Exercise[]): MuscleBalance {
	const scores = muscleScores(
		itemMuscles(items, exercises).map((muscles) => ({ muscles, sets: 1 }))
	);
	const trained = scores.filter((score) => totalScore(score) > 0);
	const covered = scores.filter((score) => totalScore(score) >= COVERED_SCORE);

	return {
		focus: isFullBody(covered) ? 'full-body' : focusAreas(covered),
		trained,
		untrained: scores.filter((score) => totalScore(score) === 0).map((score) => score.group)
	};
}

function itemMuscles(items: Item[], exercises: Exercise[]): Muscles[] {
	const exercisesById = new Map(exercises.map((exercise) => [exercise.id, exercise]));
	const muscles: Muscles[] = [];

	for (const { exerciseId, variationId } of items) {
		const exercise = exercisesById.get(exerciseId);
		if (!exercise || !findVariation(exercise, variationId)) continue;

		muscles.push(effectiveMuscles(exercise, variationId));
	}

	return muscles;
}

export function muscleScores(work: MuscleWork[]): MuscleScore[] {
	return MUSCLE_GROUPS.map((group) => {
		const score: MuscleScore = { group, primary: 0, secondary: 0 };
		for (const { muscles, sets } of work) {
			if (muscles.primary.includes(group)) score.primary += sets * PRIMARY_SCORE;
			if (muscles.secondary.includes(group)) score.secondary += sets * SECONDARY_SCORE;
		}
		return score;
	});
}

export function totalScore(score: MuscleScore): number {
	return score.primary + score.secondary;
}

function isLegGroup(group: MuscleGroup): group is LegGroup {
	return (LEG_GROUPS as readonly MuscleGroup[]).includes(group);
}

function isFullBody(covered: MuscleScore[]): boolean {
	return (
		covered.some(({ group }) => UPPER_BODY_GROUPS.includes(group)) &&
		covered.some(({ group }) => group === 'core') &&
		covered.some(({ group }) => isLegGroup(group))
	);
}

function focusAreas(covered: MuscleScore[]): FocusArea[] {
	const areaScores = new Map<FocusArea, number>();

	for (const score of covered) {
		const area = isLegGroup(score.group) ? 'legs' : score.group;
		areaScores.set(area, (areaScores.get(area) ?? 0) + totalScore(score));
	}

	return [...areaScores]
		.sort(([, first], [, second]) => second - first)
		.slice(0, MAX_FOCUS_AREAS)
		.map(([area]) => area);
}
