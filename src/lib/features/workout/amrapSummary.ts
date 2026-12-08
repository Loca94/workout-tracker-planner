import { fastestAndSlowest, roundDurations } from '#lib/engine/rounds.ts';
import { amrapResultLabel } from '#lib/format/amrapResultLabel.ts';
import { formatClock } from '#lib/format/clock.ts';

export type RoundDurationRow = {
	round: number;
	time: string;
	note?: 'fastest' | 'slowest';
};

export type AmrapSummary = {
	result: string;
	roundDurations: RoundDurationRow[];
};

export function amrapSummary(
	marks: number[],
	workStartMs: number,
	extraReps: number
): AmrapSummary {
	const durations = roundDurations(marks, workStartMs);
	const extremes = fastestAndSlowest(durations);

	const rows: RoundDurationRow[] = [];
	for (const [index, duration] of durations.entries()) {
		const row: RoundDurationRow = { round: index + 1, time: formatClock(duration) };
		if (index === extremes?.fastest) row.note = 'fastest';
		if (index === extremes?.slowest) row.note = 'slowest';
		rows.push(row);
	}

	return { result: amrapResultLabel(marks.length, extraReps), roundDurations: rows };
}
