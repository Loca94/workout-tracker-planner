export function formatClock(ms: number): string {
	const secondsRoundedUp = Math.max(0, Math.ceil(ms / 1000));
	const h = Math.floor(secondsRoundedUp / 3600);
	const m = Math.floor((secondsRoundedUp % 3600) / 60);
	const s = secondsRoundedUp % 60;
	const pad = (n: number) => String(n).padStart(2, '0');
	return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
