import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '#lib/model/settings.ts';
import { db } from './db';
import { getSettings, saveSettings } from './settingsRepo';

describe('getSettings', () => {
	it('gives the defaults until something is saved, then what was saved', async () => {
		expect(await getSettings()).toEqual(DEFAULT_SETTINGS);

		await saveSettings({ prepSec: 15, disabledAlerts: ['halfway'] });

		expect(await getSettings()).toEqual({ prepSec: 15, disabledAlerts: ['halfway'] });
	});

	it('falls back to the defaults when the stored record is unreadable', async () => {
		await db.settings.put({ id: 'current', prepSec: 7 } as never);

		expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
	});
});
