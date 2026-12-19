import { describe, expect, it } from 'vitest';
import { loadsLabel } from './loadsLabel';

describe('loadsLabel', () => {
	it('lists each load once, lightest first', () => {
		const items = [{ loadKg: 24 }, { loadKg: 12 }, {}, { loadKg: 16 }, { loadKg: 12 }];

		expect(loadsLabel(items)).toBe("You'll need 12, 16 and 24 kg");
	});

	it('is empty when nothing is loaded', () => {
		expect(loadsLabel([{}, {}])).toBeUndefined();
	});
});
