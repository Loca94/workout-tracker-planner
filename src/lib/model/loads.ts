/** Each different load, lightest first. */
export function distinctLoads(items: { loadKg?: number }[]): number[] {
	const loads = items.map((item) => item.loadKg).filter((load) => load !== undefined);
	return [...new Set(loads)].sort((a, b) => a - b);
}
