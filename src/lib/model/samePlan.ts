import type { Session } from './session';

// The plan is the workout as written; loads are left out so going heavier stays comparable.
export function samePlan(first: Session, second: Session): boolean {
	const a = first.played.workout;
	const b = second.played.workout;

	if (a.id !== b.id || a.mode !== b.mode) return false;
	if (!sameFields(a.config, b.config)) return false;
	if (a.items.length !== b.items.length) return false;

	return a.items.every((item, index) => sameFields(item, b.items[index], ['loadKg']));
}

function sameFields(first: object, second: object, ignored: string[] = []): boolean {
	const a: Record<string, unknown> = { ...first };
	const b: Record<string, unknown> = { ...second };
	const keys = new Set([...Object.keys(a), ...Object.keys(b)]);

	for (const key of keys) {
		if (ignored.includes(key)) continue;
		if (a[key] !== b[key]) return false;
	}
	return true;
}
