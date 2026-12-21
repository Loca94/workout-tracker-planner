import type { AlertType } from '#lib/model/alertType.ts';
import type { Alert, Segment } from './timeline';

const TICK_SECONDS = [3, 2, 1];
const ANNOUNCE_BEFORE_MS = 5_000;
const HALFWAY_MIN_MS = 40_000;

const PRIORITY_WHEN_SIMULTANEOUS: AlertType[] = [
	'go',
	'switch',
	'end',
	'halfway',
	'announce',
	'tick'
];

export function buildAlerts(segments: Segment[]): Alert[] {
	const alerts: Alert[] = [];

	for (const [segmentIndex, segment] of segments.entries()) {
		if (segment.kind !== 'work') continue;

		const add = (type: AlertType, atMs: number) => {
			if (atMs >= 0) alerts.push({ atMs, segmentIndex, type });
		};

		if (isSecondSideOfHold(segments[segmentIndex - 1], segment)) {
			add('switch', segment.startMs);
		} else {
			add('announce', segment.startMs - ANNOUNCE_BEFORE_MS);
			for (const seconds of TICK_SECONDS) {
				add('tick', segment.startMs - seconds * 1000);
			}
			add('go', segment.startMs);
		}

		const durationMs = segment.endMs - segment.startMs;
		if (durationMs >= HALFWAY_MIN_MS) {
			add('halfway', segment.startMs + durationMs / 2);
		}
	}

	const lastIndex = segments.length - 1;
	if (lastIndex >= 0) {
		alerts.push({ atMs: segments[lastIndex].endMs, segmentIndex: lastIndex, type: 'end' });
	}

	return alerts.sort(
		(a, b) =>
			a.atMs - b.atMs ||
			PRIORITY_WHEN_SIMULTANEOUS.indexOf(a.type) - PRIORITY_WHEN_SIMULTANEOUS.indexOf(b.type)
	);
}

function isSecondSideOfHold(previous: Segment | undefined, segment: Segment): boolean {
	return (
		previous !== undefined &&
		previous.kind === 'work' &&
		previous.itemIndex === segment.itemIndex &&
		previous.side !== undefined &&
		segment.side !== undefined &&
		previous.side !== segment.side
	);
}
