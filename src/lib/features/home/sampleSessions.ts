import { addDays } from '#lib/model/calendar.ts';
import type { DaySession } from './trainingDays';

// Made-up history for the prototype, until finished workouts are saved.
const SAMPLE_WORKOUTS = [
	{ workoutName: 'Swing, squat, halo EMOM', minutes: 21 },
	{ workoutName: 'Hip mobility flow', minutes: 8 },
	{ workoutName: '20-minute AMRAP', minutes: 20 },
	{ workoutName: 'Swing Tabata', minutes: 4 }
];

// The same days always get the same sessions, so a reload shows the same history.
export function sampleSessions(today: Date): DaySession[] {
	const sessions: DaySession[] = [];

	for (let daysAgo = 1; daysAgo <= 371; daysAgo++) {
		const date = addDays(today, -daysAgo);
		const dayNumber = Math.round(date.getTime() / 86_400_000);
		// A number from 0 to 1 that looks random but depends only on the day.
		const roll = Math.abs(Math.sin(dayNumber) * 10_000) % 1;
		if (roll >= 0.5) continue;

		const workout = SAMPLE_WORKOUTS[Math.floor(roll * 2 * SAMPLE_WORKOUTS.length)]!;
		sessions.push({ date, ...workout });
	}

	return sessions;
}
