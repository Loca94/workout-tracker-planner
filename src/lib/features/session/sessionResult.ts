import { buildTimeline } from '#lib/engine/buildTimeline.ts';
import { playedIntervals } from '#lib/engine/playedIntervals.ts';
import { amrapResultLabel } from '#lib/format/amrapResultLabel.ts';
import { completedIntervalsLabel } from '#lib/format/completedIntervalsLabel.ts';
import type { Session } from '#lib/model/session.ts';

export function sessionResult({ played, result }: Session): string {
	if (result.kind === 'rounds') {
		return amrapResultLabel(result.roundDurationsMs.length, result.extraReps);
	}

	// A session doesn't store how many intervals were planned: the workout it copied gives it.
	const timeline = buildTimeline(played);
	const total = playedIntervals(timeline, timeline.totalMs).completed;

	return completedIntervalsLabel(result.completedIntervals, total);
}
