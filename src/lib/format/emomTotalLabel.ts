import { formatClock } from './clock';

/** "14 × 01:30 = 21:00". */
export function emomTotalLabel(intervals: number, intervalSec: number): string {
	const total = formatClock(intervals * intervalSec * 1000);
	return `${intervals} × ${formatClock(intervalSec * 1000)} = ${total}`;
}
