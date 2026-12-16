import { NAME_MAX_LENGTH } from './fields';

/** "Swing Tabata" → "Swing Tabata (copy)", or "(copy 2)", "(copy 3)"… when that name is taken. */
export function copyName(name: string, takenNames: string[]): string {
	const taken = new Set(takenNames);

	for (let count = 1; ; count++) {
		const suffix = count === 1 ? ' (copy)' : ` (copy ${count})`;
		// A long name is shortened so the copy still fits the name limit.
		const candidate = name.slice(0, NAME_MAX_LENGTH - suffix.length) + suffix;

		if (!taken.has(candidate)) return candidate;
	}
}
