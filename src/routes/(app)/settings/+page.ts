import { getSettings } from '#lib/storage/settingsRepo.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => ({ settings: await getSettings() });
