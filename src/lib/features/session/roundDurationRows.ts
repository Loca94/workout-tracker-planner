import { fastestAndSlowest } from '#lib/engine/rounds.ts';
import { formatClock } from '#lib/format/clock.ts';

export type RoundDurationRow = {
	round: number;
	time: string;
	/** Of the longest round, from 0 to 1. */
	share: number;
	note?: 'fastest' | 'slowest';
};

export function roundDurationRows(durationsMs: number[]): RoundDurationRow[] {
	const extremes = fastestAndSlowest(durationsMs);
	const longestMs = Math.max(...durationsMs);

	const rows: RoundDurationRow[] = [];
	for (const [index, duration] of durationsMs.entries()) {
		const row: RoundDurationRow = {
			round: index + 1,
			time: formatClock(duration),
			share: duration / longestMs
		};
		if (index === extremes?.fastest) row.note = 'fastest';
		if (index === extremes?.slowest) row.note = 'slowest';
		rows.push(row);
	}

	return rows;
}
