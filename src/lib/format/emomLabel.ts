export function emomLabel(interval: number, intervals: number, intervalSec: number): string {
	const unit = intervalSec === 60 ? 'Minute' : 'Interval';
	return `${unit} ${interval} / ${intervals}`;
}
