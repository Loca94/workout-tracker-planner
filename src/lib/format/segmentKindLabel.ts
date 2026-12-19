type MirroredEngineSegmentKind = 'prep' | 'work' | 'rest';

const labels: Record<MirroredEngineSegmentKind, string> = {
	prep: 'Get ready',
	work: 'Work',
	rest: 'Rest'
};

export function segmentKindLabel(kind: MirroredEngineSegmentKind): string {
	return labels[kind];
}
