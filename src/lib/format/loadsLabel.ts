const list = new Intl.ListFormat('en-GB', { type: 'conjunction' });

/** "You'll need 12, 16 and 24 kg"; undefined when nothing is loaded. */
export function loadsLabel(items: { loadKg?: number }[]): string | undefined {
	const loads = new Set<number>();
	for (const item of items) {
		if (item.loadKg !== undefined) loads.add(item.loadKg);
	}
	if (loads.size === 0) return undefined;

	const lightestFirst = [...loads].sort((a, b) => a - b);

	return `You'll need ${list.format(lightestFirst.map(String))} kg`;
}
