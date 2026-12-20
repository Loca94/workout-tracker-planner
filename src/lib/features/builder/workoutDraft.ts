import {
	type AmrapConfig,
	type EmomConfig,
	type IntervalsConfig,
	type Workout,
	type WorkoutMode
} from '#lib/model/workout.ts';
import { itemFromRow, rowFromItem, type DraftRow } from './rowDraft';

/**
 * What the Builder's form edits: plain values that inputs can bind to.
 * It holds the settings of every mode, but only the chosen mode's are saved.
 */
export type WorkoutDraft = {
	name: string;
	mode: WorkoutMode;
	amrapMinutes: number;
	emom: EmomConfig;
	intervals: Omit<IntervalsConfig, 'restBetweenRoundsSec'>;
	/** Off: the rest between rounds is the same as the rest between exercises. */
	ownRestBetweenRounds: boolean;
	restBetweenRoundsSec: number;
	rows: DraftRow[];
};

const DEFAULT_AMRAP_MINUTES = 20;
const DEFAULT_EMOM: EmomConfig = { intervalSec: 60, intervals: 10 };
const DEFAULT_INTERVALS = { workSec: 30, restSec: 15, rounds: 5 };

export function emptyDraft(): WorkoutDraft {
	return {
		name: '',
		mode: 'emom',
		amrapMinutes: DEFAULT_AMRAP_MINUTES,
		emom: { ...DEFAULT_EMOM },
		intervals: { ...DEFAULT_INTERVALS },
		ownRestBetweenRounds: false,
		restBetweenRoundsSec: DEFAULT_INTERVALS.restSec,
		rows: []
	};
}

export function draftFromWorkout(workout: Workout): WorkoutDraft {
	const draft: WorkoutDraft = {
		...emptyDraft(),
		name: workout.name,
		mode: workout.mode,
		rows: workout.items.map(rowFromItem)
	};

	if (workout.mode === 'amrap') {
		draft.amrapMinutes = Math.max(1, Math.round(workout.config.durationSec / 60));
	} else if (workout.mode === 'emom') {
		draft.emom = { ...workout.config };
	} else {
		const { restBetweenRoundsSec, ...config } = workout.config;
		draft.intervals = config;
		draft.ownRestBetweenRounds = restBetweenRoundsSec !== undefined;
		draft.restBetweenRoundsSec = restBetweenRoundsSec ?? config.restSec;
	}

	return draft;
}

/** Switching mode starts the new mode's settings from their defaults. */
export function changeMode(draft: WorkoutDraft, mode: WorkoutMode): void {
	if (mode === draft.mode) return;

	draft.mode = mode;

	if (mode === 'amrap') draft.amrapMinutes = DEFAULT_AMRAP_MINUTES;
	else if (mode === 'emom') draft.emom = { ...DEFAULT_EMOM };
	else {
		draft.intervals = { ...DEFAULT_INTERVALS };
		draft.ownRestBetweenRounds = false;
		draft.restBetweenRoundsSec = DEFAULT_INTERVALS.restSec;
	}
}

export function workoutFromDraft(
	draft: WorkoutDraft,
	kept: Pick<Workout, 'id' | 'description' | 'favourite'>
): Workout {
	const base = {
		id: kept.id,
		name: draft.name,
		description: kept.description,
		favourite: kept.favourite,
		items: draft.rows.map(itemFromRow)
	};

	if (draft.mode === 'amrap') {
		const config: AmrapConfig = { durationSec: draft.amrapMinutes * 60 };
		return { ...base, mode: 'amrap', config };
	}

	if (draft.mode === 'emom') {
		return { ...base, mode: 'emom', config: { ...draft.emom } };
	}

	const config: IntervalsConfig = { ...draft.intervals };
	if (draft.ownRestBetweenRounds) config.restBetweenRoundsSec = draft.restBetweenRoundsSec;

	return { ...base, mode: 'intervals', config };
}

/** A mobility routine: each hold sets its own length, so the work time means nothing. */
export function holdsOnly(rows: DraftRow[]): boolean {
	return rows.length > 0 && rows.every((row) => row.kind === 'hold');
}
