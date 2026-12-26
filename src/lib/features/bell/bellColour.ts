const LIGHTEST_KG = 8;
const STEP_KG = 4;
const COMPETITION_COLOURS = ['pink', 'blue', 'yellow', 'purple', 'green', 'orange', 'red'] as const;

export type BellColour = (typeof COMPETITION_COLOURS)[number] | 'grey';

export function bellColour(kg: number): BellColour {
	const index = Math.floor((kg - LIGHTEST_KG) / STEP_KG);
	return COMPETITION_COLOURS[index] ?? 'grey';
}

/** An in-between bell, like 14 or 18 kg, has the colour of the lighter one and a band on its handle. */
export function hasBand(kg: number): boolean {
	return kg % STEP_KG !== 0;
}

/** Sets --bell and --bell-ink on the element. Without a load they are neutral. */
export function bellStyle(kg: number | undefined): string {
	const colour = kg === undefined ? 'none' : bellColour(kg);
	return `--bell: var(--bell-${colour}); --bell-ink: var(--bell-${colour}-ink)`;
}
