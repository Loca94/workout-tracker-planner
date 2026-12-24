import { sessionMetrics } from '#lib/model/metrics.ts';
import { samePlan } from '#lib/model/samePlan.ts';
import type { Session } from '#lib/model/session.ts';

export type ProgressMeasure = 'rounds' | 'roundTime' | 'volume';

export type ProgressPoint = { sessionId: string; date: Date; value: number };

export type ProgressChart = { measure: ProgressMeasure; points: ProgressPoint[] };

const MAX_SESSIONS = 20;

/** The last completed sessions of the same plan, oldest first. A chart needs at least two points. */
export function workoutProgress(session: Session, history: Session[]): ProgressChart[] {
	const sessions = history
		.filter((other) => other.status === 'completed' && samePlan(other, session))
		.sort((first, second) => first.startedAt - second.startedAt)
		.slice(-MAX_SESSIONS);

	const measures: ProgressMeasure[] =
		session.result.kind === 'rounds' ? ['rounds', 'roundTime'] : ['volume'];

	const charts: ProgressChart[] = [];
	for (const measure of measures) {
		const points = progressPoints(sessions, measure);
		if (points.length >= 2) charts.push({ measure, points });
	}
	return charts;
}

function progressPoints(sessions: Session[], measure: ProgressMeasure): ProgressPoint[] {
	const points: ProgressPoint[] = [];
	for (const session of sessions) {
		const value = measureValue(session, measure);
		if (value === undefined) continue;
		points.push({ sessionId: session.id, date: new Date(session.startedAt), value });
	}
	return points;
}

function measureValue(session: Session, measure: ProgressMeasure): number | undefined {
	if (measure === 'volume') return sessionMetrics(session).volumeKg;
	if (session.result.kind !== 'rounds') return undefined;
	if (measure === 'rounds') return session.result.roundDurationsMs.length;

	const averageMs = sessionMetrics(session).averageRoundMs;
	return averageMs === undefined ? undefined : Math.round(averageMs / 1000);
}
