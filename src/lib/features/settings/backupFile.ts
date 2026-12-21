import { dayKey } from '#lib/model/calendar.ts';

export function backupFileName(date: Date): string {
	return `workout-planner-backup-${dayKey(date)}.json`;
}

export function downloadText(text: string, fileName: string): void {
	const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
	const link = document.createElement('a');

	link.href = url;
	link.download = fileName;
	link.click();
	URL.revokeObjectURL(url);
}
