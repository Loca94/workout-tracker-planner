import { z } from 'zod';
import { exerciseSchema } from './exercise';
import { sessionSchema } from './session';
import { settingsSchema } from './settings';
import { workoutSchema } from './workout';

export const BACKUP_VERSION = 1;

export const backupSchema = z.object({
	app: z.literal('workout-planner', 'This is not a Workout Planner backup'),
	version: z.literal(BACKUP_VERSION, 'This backup comes from a different version of the app'),
	exportedAt: z.string(),
	exercises: z.array(exerciseSchema),
	workouts: z.array(workoutSchema),
	sessions: z.array(sessionSchema),
	settings: settingsSchema
});

export type Backup = z.infer<typeof backupSchema>;

export type BackupParseResult = { ok: true; backup: Backup } | { ok: false; problem: string };

export function parseBackup(text: string): BackupParseResult {
	let json: unknown;

	try {
		json = JSON.parse(text);
	} catch {
		return { ok: false, problem: 'This file is not a backup: it is not valid JSON' };
	}

	const parsed = backupSchema.safeParse(json);

	if (parsed.success) return { ok: true, backup: parsed.data };

	const [first] = parsed.error.issues;
	const where = first.path.join('.');

	return { ok: false, problem: where ? `${where}: ${first.message}` : first.message };
}
