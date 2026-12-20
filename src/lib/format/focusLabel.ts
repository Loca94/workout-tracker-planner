import type { MuscleBalance } from '#lib/model/muscleBalance.ts';
import { muscleLabel } from './muscleLabel';

export function focusLabel(focus: MuscleBalance['focus']): string {
	if (focus === 'full-body') return 'Full body';

	const names = focus.map((area) => (area === 'legs' ? 'legs' : muscleLabel(area).toLowerCase()));
	const line = names.join(' + ');

	return line.charAt(0).toUpperCase() + line.slice(1);
}
