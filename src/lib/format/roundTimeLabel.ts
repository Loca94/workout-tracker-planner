import { formatClock } from './clock';

export function roundTimeLabel(seconds: number): string {
	return `${formatClock(seconds * 1000)} per round`;
}
