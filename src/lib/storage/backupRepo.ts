import { BACKUP_VERSION, type Backup } from '#lib/model/backup.ts';
import { enrichWorkout } from '#lib/model/enrichWorkout.ts';
import type { Exercise } from '#lib/model/exercise.ts';
import type { Workout } from '#lib/model/workout.ts';
import { db } from './db';
import { askToKeepStorage } from './persistentStorage';
import { getSettings, settingsRecord } from './settingsRepo';
import { OK, refused, type WriteResult } from './writeResult';

export type ImportMode = 'merge' | 'replace';

export function exportBackup(now: number): Promise<Backup> {
	return db.transaction('r', [db.exercises, db.workouts, db.sessions, db.settings], async () => ({
		app: 'workout-planner',
		version: BACKUP_VERSION,
		exportedAt: new Date(now).toISOString(),
		exercises: await db.exercises.toArray(),
		workouts: await db.workouts.toArray(),
		sessions: await db.sessions.toArray(),
		settings: await getSettings()
	}));
}

export async function importBackup(backup: Backup, mode: ImportMode): Promise<WriteResult> {
	const result = await db.transaction(
		'rw',
		[db.exercises, db.workouts, db.sessions, db.settings],
		async () => {
			const replacing = mode === 'replace';
			const kept = {
				exercises: replacing ? [] : await db.exercises.toArray(),
				workouts: replacing ? [] : await db.workouts.toArray()
			};
			const exercises = withFileCopies(kept.exercises, backup.exercises);
			const workouts = withFileCopies(kept.workouts, backup.workouts);
			const problems = workoutsMissingExercises(workouts, exercises);

			if (problems.length > 0) return refused(...problems);

			if (replacing) {
				await Promise.all([db.exercises.clear(), db.workouts.clear(), db.sessions.clear()]);
			}

			await db.exercises.bulkPut(backup.exercises);
			await db.workouts.bulkPut(backup.workouts);
			await db.sessions.bulkPut(backup.sessions);
			await db.settings.put(settingsRecord(backup.settings));
			return OK;
		}
	);

	if (result.ok) askToKeepStorage();
	return result;
}

function withFileCopies<T extends { id: string }>(local: T[], fromFile: T[]): T[] {
	const byId = new Map(local.map((record) => [record.id, record]));

	for (const record of fromFile) byId.set(record.id, record);

	return [...byId.values()];
}

function workoutsMissingExercises(workouts: Workout[], exercises: Exercise[]): string[] {
	const problems: string[] = [];

	for (const workout of workouts) {
		const enriched = enrichWorkout(workout, exercises);

		if (!enriched.ok) problems.push(...enriched.problems.map((p) => `${workout.name}: ${p}`));
	}

	return problems;
}
