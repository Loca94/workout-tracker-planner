import { describe, expect, it } from 'vitest';
import { muscleLabel } from './muscleLabel';

describe('muscleLabel', () => {
	it('writes a muscle group as words', () => {
		expect(muscleLabel('upper-back')).toBe('Upper back');
		expect(muscleLabel('quads')).toBe('Quads');
	});
});
