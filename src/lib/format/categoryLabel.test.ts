import { describe, expect, it } from 'vitest';
import { categoryLabel } from './categoryLabel';

describe('categoryLabel', () => {
	it('names every category', () => {
		expect(categoryLabel('kettlebell')).toBe('Kettlebell');
		expect(categoryLabel('bodyweight')).toBe('Bodyweight');
		expect(categoryLabel('mobility')).toBe('Mobility');
	});
});
