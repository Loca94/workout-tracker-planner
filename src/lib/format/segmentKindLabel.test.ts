import { describe, expect, it } from 'vitest';
import { segmentKindLabel } from './segmentKindLabel';

describe('segmentKindLabel', () => {
	it('names each kind of segment', () => {
		expect(segmentKindLabel('prep')).toBe('Get ready');
		expect(segmentKindLabel('work')).toBe('Work');
		expect(segmentKindLabel('rest')).toBe('Rest');
	});
});
