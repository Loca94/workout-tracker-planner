/** "Minute 2 / 9" for a classic EMOM, "Interval 2 / 9" when an interval isn't one minute long. */
export function emomLabel(interval: number, intervals: number, intervalSec: number): string {
	const unit = intervalSec === 60 ? 'Minute' : 'Interval';
	return `${unit} ${interval} / ${intervals}`;
}
