import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { seedExercises } from '#lib/model/seed/index.ts';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import type { Session } from '#lib/model/session.ts';
import { db } from './db';
import { exportBackup, importBackup } from './backupRepo';
import { getSettings, saveSettings } from './settingsRepo';

const [sample, other] = seedWorkouts;
const session = { id: 'session-1' } as Session;

beforeEach(async () => {
	await Promise.all([
		db.exercises.clear(),
		db.workouts.clear(),
		db.sessions.clear(),
		db.settings.clear()
	]);
	await db.exercises.bulkPut(seedExercises);
	await db.workouts.bulkPut([sample, other]);
	await db.sessions.put(session);
	await saveSettings({ prepSec: 15, disabledAlerts: ['halfway'] });
});

describe('exportBackup and importBackup', () => {
	it('bring back everything after the data is wiped', async () => {
		const backup = await exportBackup(0);
		await db.exercises.clear();
		await db.workouts.clear();
		await db.sessions.clear();
		await db.settings.clear();

		expect(await importBackup(backup, 'replace')).toEqual({ ok: true });
		expect(await exportBackup(0)).toEqual(backup);
	});

	it('merge keeps what the file does not have, and the file wins a clash', async () => {
		const backup = await exportBackup(0);
		await db.workouts.put({ ...sample, name: 'Renamed here' });
		await db.workouts.put({ ...other, id: 'made-since', name: 'Made since' });
		await saveSettings({ prepSec: 5, disabledAlerts: [] });

		expect(await importBackup(backup, 'merge')).toEqual({ ok: true });
		expect((await db.workouts.get(sample.id))?.name).toBe(sample.name);
		expect(await db.workouts.get('made-since')).toBeDefined();
		expect(await getSettings()).toEqual(backup.settings);
	});

	it('replace removes what the file does not have', async () => {
		const backup = { ...(await exportBackup(0)), sessions: [] };

		await importBackup(backup, 'replace');

		expect(await db.sessions.count()).toBe(0);
	});

	it('refuses a workout whose exercise would be missing, and changes nothing', async () => {
		const backup = { ...(await exportBackup(0)), exercises: [] };

		const result = await importBackup(backup, 'replace');

		expect(result.ok).toBe(false);
		expect(await db.exercises.count()).toBe(seedExercises.length);
		expect(await db.sessions.count()).toBe(1);
	});
});
