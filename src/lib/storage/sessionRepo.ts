import { sessionSchema, type Session } from '#lib/model/session.ts';
import { db } from './db';
import { askToKeepStorage } from './persistentStorage';
import { OK, schemaProblems, type WriteResult } from './writeResult';

export function listSessions(): Promise<Session[]> {
	return db.sessions.toArray();
}

export function getSession(id: string): Promise<Session | undefined> {
	return db.sessions.get(id);
}

export async function saveSession(session: Session): Promise<WriteResult> {
	const parsed = sessionSchema.safeParse(session);

	if (!parsed.success) return schemaProblems(parsed.error);

	await db.sessions.put(parsed.data);
	askToKeepStorage();
	return OK;
}

export async function deleteSession(id: string): Promise<void> {
	await db.sessions.delete(id);
}
