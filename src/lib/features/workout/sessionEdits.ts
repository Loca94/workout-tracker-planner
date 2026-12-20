import type { Session } from '#lib/model/session.ts';

export function withExtraReps(session: Session, extraReps: number): Session {
	if (session.result.kind !== 'rounds') return session;

	return { ...session, result: { ...session.result, extraReps } };
}

export function withLoad(session: Session, itemIndex: number, loadKg: number): Session {
	const items = session.played.items.map((item, index) =>
		index === itemIndex ? { ...item, loadKg: loadKg === 0 ? undefined : loadKg } : item
	);

	return { ...session, played: { ...session.played, items } };
}
