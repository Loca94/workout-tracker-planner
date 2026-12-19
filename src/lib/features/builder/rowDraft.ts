import { findVariation, type Exercise, type Variation } from '#lib/model/exercise.ts';
import type { WorkoutItem } from '#lib/model/workout.ts';

const DEFAULT_REPS = 10;
const DEFAULT_HOLD_SEC = 30;
const NO_LOAD_KG = 0;

export type DraftRow = {
	key: string;
	exerciseId: string;
	variationId: string;
	kind: WorkoutItem['kind'];
	reps: number;
	holdSec: number;
	loadKg: number;
	perSide: boolean;
};

export function rowFromItem(item: WorkoutItem): DraftRow {
	return {
		key: crypto.randomUUID(),
		exerciseId: item.exerciseId,
		variationId: item.variationId,
		kind: item.kind,
		reps: item.kind === 'reps' ? item.reps : DEFAULT_REPS,
		holdSec: item.kind === 'hold' ? item.holdSec : DEFAULT_HOLD_SEC,
		loadKg: item.loadKg ?? NO_LOAD_KG,
		perSide: item.perSide
	};
}

export function newRow(exercise: Exercise): DraftRow {
	return {
		key: crypto.randomUUID(),
		exerciseId: exercise.id,
		variationId: exercise.defaultVariationId,
		kind: exercise.category === 'mobility' ? 'hold' : 'reps',
		reps: DEFAULT_REPS,
		holdSec: DEFAULT_HOLD_SEC,
		loadKg: exercise.defaultLoadKg ?? NO_LOAD_KG,
		perSide: findVariation(exercise, exercise.defaultVariationId)?.perSide ?? false
	};
}

export function countRowsByExercise(rows: DraftRow[]): Map<string, number> {
	const counts = new Map<string, number>();

	for (const row of rows) {
		counts.set(row.exerciseId, (counts.get(row.exerciseId) ?? 0) + 1);
	}

	return counts;
}

export function itemFromRow(row: DraftRow): WorkoutItem {
	const base = {
		exerciseId: row.exerciseId,
		variationId: row.variationId,
		loadKg: row.loadKg === NO_LOAD_KG ? undefined : row.loadKg,
		perSide: row.perSide
	};

	if (row.kind === 'reps') return { ...base, kind: 'reps', reps: row.reps };
	return { ...base, kind: 'hold', holdSec: row.holdSec };
}

export function changeVariation(row: DraftRow, variation: Variation): void {
	row.variationId = variation.id;
	row.perSide = variation.perSide;
}

export function copyRow(row: DraftRow): DraftRow {
	return { ...row, key: crypto.randomUUID() };
}
