import { formatClock } from './clock';

export function emomTotalLabel(intervals: number, intervalSec: number): string {
	const total = formatClock(intervals * intervalSec * 1000);
	return `${intervals} × ${formatClock(intervalSec * 1000)} = ${total}`;
}
