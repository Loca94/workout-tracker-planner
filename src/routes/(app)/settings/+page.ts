import { getSettings } from '#lib/storage/settingsRepo.ts';
import type { PageLoad } from './$types';

// The settings live in the browser's IndexedDB, which the server can't read.
export const ssr = false;

export const load: PageLoad = async () => ({ settings: await getSettings() });
