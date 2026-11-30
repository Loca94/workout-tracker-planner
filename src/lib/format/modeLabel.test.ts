import { describe, expect, it } from 'vitest';
import { modeLabel } from './modeLabel';

describe('modeLabel', () => {
	it('names every mode', () => {
		expect(modeLabel('emom')).toBe('EMOM');
		expect(modeLabel('amrap')).toBe('AMRAP');
		expect(modeLabel('intervals')).toBe('Intervals');
	});
});
