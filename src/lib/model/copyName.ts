import { NAME_MAX_LENGTH } from './fields';

export function copyName(name: string, takenNames: string[]): string {
	const taken = new Set(takenNames);

	for (let count = 1; ; count++) {
		const suffix = count === 1 ? ' (copy)' : ` (copy ${count})`;
		const shortenedName = name.slice(0, NAME_MAX_LENGTH - suffix.length);
		const candidate = shortenedName + suffix;

		if (!taken.has(candidate)) return candidate;
	}
}
