import { dayKey, weekStart } from '#lib/model/calendar.ts';
import {
	muscleScores,
	totalScore,
	type MuscleScore,
	type MuscleWork
} from '#lib/model/muscleBalance.ts';
import type { MuscleGroup } from '#lib/model/muscles.ts';
import type { Session } from '#lib/model/session.ts';
import { setsDone } from '#lib/model/setsDone.ts';
import { recentSessions } from './recentSessions';

export type WeekMuscles = {
	/** In sets, the most trained first. */
	trained: MuscleScore[];
	untrained: MuscleGroup[];
};

/** Every set done that week counts for the muscles its exercise had when it was played. */
export function weekMuscles(sessions: Session[], start: Date, today: Date): WeekMuscles {
	const work: MuscleWork[] = [];

	for (const session of recentSessions(sessions, today)) {
		if (dayKey(weekStart(new Date(session.startedAt))) !== dayKey(start)) continue;

		const sets = setsDone(session);
		for (const [index, { muscles }] of session.played.items.entries()) {
			work.push({ muscles, sets: sets[index] });
		}
	}

	const scores = muscleScores(work);
	return {
		trained: scores
			.filter((score) => totalScore(score) > 0)
			.sort((first, second) => totalScore(second) - totalScore(first)),
		untrained: scores.filter((score) => totalScore(score) === 0).map((score) => score.group)
	};
}
