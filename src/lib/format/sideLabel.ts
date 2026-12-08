// Mirrors Side from the engine, which format/ can't import.
type SideName = 'L' | 'R';

/** "Left side" or "Right side", or "Switch side" right after the hold changes sides. */
export function sideLabel(side: SideName, switching: boolean): string {
	if (switching) return 'Switch side';
	return side === 'L' ? 'Left side' : 'Right side';
}
