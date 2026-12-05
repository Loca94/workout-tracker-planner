// Mirrors SegmentKind from the engine, which format/ can't import. Passing a SegmentKind still
// type-checks against it, so a new kind in the engine fails to compile here.
type SegmentKindName = 'prep' | 'work' | 'rest';

const labels: Record<SegmentKindName, string> = {
	prep: 'Get ready',
	work: 'Work',
	rest: 'Rest'
};

export function segmentKindLabel(kind: SegmentKindName): string {
	return labels[kind];
}
