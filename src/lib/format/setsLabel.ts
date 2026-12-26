export function setsLabel(sets: number): string {
	return sets === 1 ? '1 set' : `${sets.toLocaleString('en-GB')} sets`;
}
