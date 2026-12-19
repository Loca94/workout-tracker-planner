import type { Muscles } from '#lib/model/muscles.ts';
import { muscleLabel } from './muscleLabel';

export function musclesLabel(muscles: Muscles): string {
	const parts: string[] = [];

	if (muscles.primary.length > 0) parts.push(muscles.primary.map(muscleLabel).join(', '));
	if (muscles.secondary.length > 0) {
		parts.push(`${muscles.secondary.map(muscleLabel).join(', ')} (secondary)`);
	}

	return parts.length > 0 ? parts.join(' · ') : 'No muscles set';
}
