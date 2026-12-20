import { isExpired, type ActiveSession } from '#lib/model/activeSession.ts';
import { db } from './db';

const ONLY_ID = 'current';

export async function saveActiveSession(session: ActiveSession): Promise<void> {
	await db.activeSession.put({ ...session, id: ONLY_ID });
}

export async function getActiveSession(now: number): Promise<ActiveSession | undefined> {
	const session = await db.activeSession.get(ONLY_ID);

	if (!session || isExpired(session, now)) return undefined;

	return session;
}

export async function clearActiveSession(): Promise<void> {
	await db.activeSession.delete(ONLY_ID);
}
