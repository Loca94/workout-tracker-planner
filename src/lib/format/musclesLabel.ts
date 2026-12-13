import type { Muscles } from '#lib/model/muscles.ts';
import { muscleLabel } from './muscleLabel';

/** "Shoulders, Quads · Core (secondary)": primary groups first. */
export function musclesLabel(muscles: Muscles): string {
	const parts: string[] = [];

	if (muscles.primary.length > 0) parts.push(muscles.primary.map(muscleLabel).join(', '));
	if (muscles.secondary.length > 0) {
		parts.push(`${muscles.secondary.map(muscleLabel).join(', ')} (secondary)`);
	}

	return parts.length > 0 ? parts.join(' · ') : 'No muscles set';
}
