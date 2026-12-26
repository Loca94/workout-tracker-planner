import { samePlan } from './samePlan';
import type { Session } from './session';

/**
 * A full session (completed, no interval skipped) is a record when it beats every earlier full
 * session of the same plan, with no item lighter than in that session. AMRAP needs more rounds
 * (then extra reps); EMOM and Intervals, whose work is fixed, need at least one item heavier. The
 * first session sets the bar.
 */
export function isPersonalRecord(session: Session, history: Session[]): boolean {
	if (!isFullSession(session)) return false;

	const earlier = history.filter(
		(other) =>
			other.id !== session.id &&
			other.startedAt < session.startedAt &&
			isFullSession(other) &&
			samePlan(other, session)
	);
	if (earlier.length === 0) return false;

	return earlier.every((other) => beats(session, other));
}

function isFullSession({ status, result }: Session): boolean {
	const skippedCount = result.kind === 'intervals' ? (result.skippedIntervals?.length ?? 0) : 0;
	return status === 'completed' && skippedCount === 0;
}

function beats(session: Session, other: Session): boolean {
	const loads = itemLoads(session);
	const otherLoads = itemLoads(other);
	const noneLighter = loads.every((load, index) => load >= otherLoads[index]);
	if (!noneLighter) return false;

	const { result } = session;
	const otherResult = other.result;

	if (result.kind === 'rounds' && otherResult.kind === 'rounds') {
		const rounds = result.roundDurationsMs.length;
		const otherRounds = otherResult.roundDurationsMs.length;
		if (rounds !== otherRounds) return rounds > otherRounds;
		return result.extraReps > otherResult.extraReps;
	}

	return loads.some((load, index) => load > otherLoads[index]);
}

function itemLoads(session: Session): number[] {
	return session.played.items.map((item) => item.loadKg ?? 0);
}
