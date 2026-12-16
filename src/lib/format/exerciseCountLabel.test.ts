import { describe, expect, it } from 'vitest';
import { exerciseCountLabel } from './exerciseCountLabel';

describe('exerciseCountLabel', () => {
	it('says "1 exercise" for one', () => {
		expect(exerciseCountLabel(1)).toBe('1 exercise');
	});

	it('uses the plural otherwise', () => {
		expect(exerciseCountLabel(3)).toBe('3 exercises');
	});
});
