import { describe, expect, it } from 'vitest';
import { amrapResultLabel } from './amrapResultLabel';

describe('amrapResultLabel', () => {
	it('gives the rounds alone when there are no extra reps', () => {
		expect(amrapResultLabel(5, 0)).toBe('5 rounds');
		expect(amrapResultLabel(0, 0)).toBe('0 rounds');
	});

	it('adds the extra reps', () => {
		expect(amrapResultLabel(5, 12)).toBe('5 rounds + 12 reps');
	});

	it('uses the singular for one round or one rep', () => {
		expect(amrapResultLabel(1, 1)).toBe('1 round + 1 rep');
	});
});
