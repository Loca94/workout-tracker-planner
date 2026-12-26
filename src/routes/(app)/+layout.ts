import { applyStarterData } from '#lib/storage/starterData.ts';
import type { LayoutLoad } from './$types';

// On the very first visit the pages would otherwise show up empty for a moment.
export const load: LayoutLoad = async () => {
	await applyStarterData();
};
