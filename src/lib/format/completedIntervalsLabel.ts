export function completedIntervalsLabel(completed: number, total: number): string {
	return `${completed} of ${total} ${total === 1 ? 'interval' : 'intervals'}`;
}
