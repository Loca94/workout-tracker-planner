import type { Session } from '#lib/model/session.ts';
import type { Workout } from '#lib/model/workout.ts';

export type SuggestedWorkout = { workout: Workout; lastSession?: Session };

const SHOWN = 3;

// Every favourite, however many, then the most recently trained; ties keep the order given.
export function suggestedWorkouts(workouts: Workout[], sessions: Session[]): SuggestedWorkout[] {
	const suggestions: SuggestedWorkout[] = workouts.map((workout) => ({
		workout,
		lastSession: lastSessionOf(workout.id, sessions)
	}));

	suggestions.sort(
		(a, b) =>
			Number(b.workout.favourite ?? false) - Number(a.workout.favourite ?? false) ||
			(b.lastSession?.startedAt ?? 0) - (a.lastSession?.startedAt ?? 0)
	);

	const favourites = workouts.filter((workout) => workout.favourite).length;
	return suggestions.slice(0, Math.max(SHOWN, favourites));
}

function lastSessionOf(workoutId: string, sessions: Session[]): Session | undefined {
	let last: Session | undefined;

	for (const session of sessions) {
		if (session.played.workout.id !== workoutId) continue;
		if (!last || session.startedAt > last.startedAt) last = session;
	}

	return last;
}
