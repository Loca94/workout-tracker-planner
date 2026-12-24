export type ChartPoint = { label: string; value: number };

const NICE_STEPS = [1, 2, 5, 10];
const COMPACT_FROM = 10_000;

// Whole-number steps only: the charts show counts, kilograms and seconds.
export function niceTicks(max: number, targetCount = 4): number[] {
	if (max <= 0) return [0, 1];

	const roughStep = max / targetCount;
	const magnitude = 10 ** Math.floor(Math.log10(roughStep));
	const niceStep = NICE_STEPS.map((step) => step * magnitude).find((step) => step >= roughStep);
	const step = Math.max(1, niceStep ?? roughStep);

	const ticks: number[] = [];
	for (let tick = 0; tick < max + step; tick += step) ticks.push(tick);
	return ticks;
}

export function tickLabel(tick: number, top: number): string {
	if (top < COMPACT_FROM) return tick.toLocaleString();
	return tick.toLocaleString(undefined, { notation: 'compact' });
}

// Thins the X labels to fit, counting back from the latest so it always keeps its label.
export function showsLabel(index: number, count: number, maxLabels: number): boolean {
	const every = Math.max(1, Math.ceil(count / maxLabels));
	return (count - 1 - index) % every === 0;
}
