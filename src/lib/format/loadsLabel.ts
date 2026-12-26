import { distinctLoads } from '#lib/model/loads.ts';

const list = new Intl.ListFormat('en-GB', { type: 'conjunction' });

/** "You'll need 12, 16 and 24 kg"; undefined when nothing is loaded. */
export function loadsLabel(items: { loadKg?: number }[]): string | undefined {
	const loads = distinctLoads(items);
	if (loads.length === 0) return undefined;

	return `You'll need ${list.format(loads.map(String))} kg`;
}
