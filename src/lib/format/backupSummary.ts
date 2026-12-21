import type { Backup } from '#lib/model/backup.ts';
import { exerciseCountLabel } from './exerciseCountLabel';
import { sessionCountLabel } from './sessionCountLabel';

export function backupSummary(backup: Backup): string {
	const workouts = backup.workouts.length;
	const workoutLabel = workouts === 1 ? '1 workout' : `${workouts} workouts`;

	return `${exerciseCountLabel(backup.exercises.length)}, ${workoutLabel}, ${sessionCountLabel(backup.sessions.length)} and your settings`;
}
