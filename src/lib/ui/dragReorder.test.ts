import { describe, expect, it } from 'vitest';
import { clampDistance, dropIndex, moveItem, rowShift } from './dragReorder';

const sizes = [80, 80, 200, 80];

describe('dropIndex', () => {
	it('passes a neighbour once the row is past its middle, whatever its height', () => {
		expect(dropIndex(sizes, 1, 100)).toBe(1);
		expect(dropIndex(sizes, 1, 101)).toBe(2);
		expect(dropIndex(sizes, 1, 241)).toBe(3);
		expect(dropIndex(sizes, 1, -40)).toBe(1);
		expect(dropIndex(sizes, 1, -41)).toBe(0);
	});
});

describe('clampDistance', () => {
	it('stops the row at both ends of the list', () => {
		expect(clampDistance(sizes, 1, -500)).toBe(-80);
		expect(clampDistance(sizes, 1, 500)).toBe(280);
	});
});

describe('rowShift', () => {
	it('moves the passed rows by the dragged row’s size, towards where it came from', () => {
		expect(sizes.map((_, index) => rowShift(sizes, 0, 2, index))).toEqual([0, -80, -80, 0]);
		expect(sizes.map((_, index) => rowShift(sizes, 3, 1, index))).toEqual([0, 80, 80, 0]);
	});
});

describe('moveItem', () => {
	it('moves one item and keeps the order of the others', () => {
		const items = ['a', 'b', 'c', 'd'];

		moveItem(items, 0, 2);
		expect(items).toEqual(['b', 'c', 'a', 'd']);

		moveItem(items, 3, 0);
		expect(items).toEqual(['d', 'b', 'c', 'a']);
	});
});
