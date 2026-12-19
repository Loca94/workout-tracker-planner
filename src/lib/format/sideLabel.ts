type MirroredEngineSide = 'L' | 'R';

export function sideLabel(side: MirroredEngineSide, switching: boolean): string {
	if (switching) return 'Switch side';
	return side === 'L' ? 'Left side' : 'Right side';
}
