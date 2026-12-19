import { describe, expect, it } from 'vitest';
import type { WorkoutItem } from '#lib/model/workout.ts';
import { changeVariation, copyRow, itemFromRow, rowFromItem } from './rowDraft';

const swings: WorkoutItem = {
	kind: 'reps',
	exerciseId: 'swing',
	variationId: 'two-hand-swing',
	reps: 15,
	loadKg: 24,
	perSide: false
};

const pigeon: WorkoutItem = {
	kind: 'hold',
	exerciseId: 'pigeon',
	variationId: 'pigeon',
	holdSec: 45,
	perSide: true
};

describe('rowFromItem and itemFromRow', () => {
	it('give back a rep item and a hold unchanged', () => {
		expect(itemFromRow(rowFromItem(swings))).toEqual(swings);
		expect(itemFromRow(rowFromItem(pigeon))).toEqual(pigeon);
	});

	it('starts a row switched to a hold at 30 seconds, and one switched to reps at 10', () => {
		const held = rowFromItem(swings);
		held.kind = 'hold';
		expect(itemFromRow(held)).toMatchObject({ kind: 'hold', holdSec: 30 });

		const counted = rowFromItem(pigeon);
		counted.kind = 'reps';
		expect(itemFromRow(counted)).toMatchObject({ kind: 'reps', reps: 10 });
	});

	it('keeps the number when a row is switched and switched back', () => {
		const row = rowFromItem(swings);

		row.kind = 'hold';
		row.kind = 'reps';

		expect(itemFromRow(row)).toEqual(swings);
	});

	it('shows no load as 0 and saves 0 as no load', () => {
		const row = rowFromItem(pigeon);
		expect(row.loadKg).toBe(0);
		expect(itemFromRow(row).loadKg).toBeUndefined();

		row.loadKg = 8;
		expect(itemFromRow(row).loadKg).toBe(8);
	});
});

describe('changeVariation', () => {
	it('takes the new variation’s side setting and keeps the numbers', () => {
		const row = rowFromItem(swings);

		changeVariation(row, { id: 'one-arm-swing', name: 'One-arm swing', perSide: true });

		expect(itemFromRow(row)).toEqual({ ...swings, variationId: 'one-arm-swing', perSide: true });
	});
});

describe('copyRow', () => {
	it('copies everything but the key', () => {
		const row = rowFromItem(swings);
		const copy = copyRow(row);

		expect(copy.key).not.toBe(row.key);
		expect(itemFromRow(copy)).toEqual(itemFromRow(row));
	});
});
