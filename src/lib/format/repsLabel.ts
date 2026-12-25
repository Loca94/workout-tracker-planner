export function repsLabel(reps: number): string {
	return reps === 1 ? '1 rep' : `${reps.toLocaleString('en-GB')} reps`;
}
