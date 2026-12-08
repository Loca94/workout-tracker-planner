export function amrapResultLabel(rounds: number, extraReps: number): string {
	const roundsText = `${rounds} ${rounds === 1 ? 'round' : 'rounds'}`;
	if (extraReps === 0) return roundsText;

	return `${roundsText} + ${extraReps} ${extraReps === 1 ? 'rep' : 'reps'}`;
}
