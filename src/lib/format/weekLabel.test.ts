import { describe, expect, it } from 'vitest';
import { weekLabel } from './weekLabel';

const today = new Date(2027, 0, 14);

describe('weekLabel', () => {
	it.each([
		['the current week', new Date(2027, 0, 11), 'This week'],
		['the week before', new Date(2027, 0, 4), 'Last week'],
		['an older week of an earlier year', new Date(2026, 11, 14), '14 December – 20 December 2026']
	])('names %s', (_, start, label) => {
		expect(weekLabel(start, today)).toBe(label);
	});
});
