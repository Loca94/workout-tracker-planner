import { describe, expect, it } from 'vitest';
import { workLabel } from './workLabel';

describe('workLabel', () => {
	it('numbers the work block out of the total', () => {
		expect(workLabel(3, 8)).toBe('Work 3 / 8');
	});
});
