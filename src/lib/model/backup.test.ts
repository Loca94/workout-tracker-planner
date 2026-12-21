import { describe, expect, it } from 'vitest';
import { BACKUP_VERSION, parseBackup, type Backup } from './backup';
import { seedExercises } from './seed/index';
import { seedWorkouts } from './seed/workouts';
import { DEFAULT_SETTINGS } from './settings';

const backup: Backup = {
	app: 'workout-planner',
	version: BACKUP_VERSION,
	exportedAt: '2026-12-21T10:00:00.000Z',
	exercises: seedExercises,
	workouts: seedWorkouts,
	sessions: [],
	settings: DEFAULT_SETTINGS
};

describe('parseBackup', () => {
	it('reads what an export wrote', () => {
		expect(parseBackup(JSON.stringify(backup))).toEqual({ ok: true, backup });
	});

	it('names the first problem and where it is', () => {
		const badName = { ...backup, workouts: [{ ...seedWorkouts[0], name: '' }] };

		expect(parseBackup(JSON.stringify(badName))).toEqual({
			ok: false,
			problem: 'workouts.0.name: Name is required'
		});
	});

	it.each([
		['text that is not JSON', 'hello', 'This file is not a backup: it is not valid JSON'],
		[
			'another app’s file',
			JSON.stringify({ ...backup, app: 'other' }),
			'app: This is not a Workout Planner backup'
		],
		[
			'a different version',
			JSON.stringify({ ...backup, version: 2 }),
			'version: This backup comes from a different version of the app'
		]
	])('rejects %s', (_name, text, problem) => {
		expect(parseBackup(text)).toEqual({ ok: false, problem });
	});
});
