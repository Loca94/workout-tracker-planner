import { DEFAULT_SETTINGS, settingsSchema, type Settings } from '#lib/model/settings.ts';
import { db } from './db';

const ONLY_ID = 'current';

export async function getSettings(): Promise<Settings> {
	const parsed = settingsSchema.safeParse(await db.settings.get(ONLY_ID));

	return parsed.success ? parsed.data : DEFAULT_SETTINGS;
}

export function settingsRecord(settings: Settings): Settings & { id: string } {
	return { ...settingsSchema.parse(settings), id: ONLY_ID };
}

export async function saveSettings(settings: Settings): Promise<void> {
	await db.settings.put(settingsRecord(settings));
}
