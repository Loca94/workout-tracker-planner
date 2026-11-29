# Timer engine

The timer engine turns a workout into a schedule and keeps track of where you are in it. It lives in `src/lib/engine/`. It is plain TypeScript with no Svelte, no browser APIs and no display text, so every part of it is unit-tested with plain numbers.

It works in two steps:

1. **Build** the whole timeline up front, before the workout starts.
2. **Play** it back: work out the current position from the clock whenever the screen needs it.

## Why timestamps instead of `setInterval`

A timer that adds one second on every `setInterval` tick drifts. Browsers throttle timers in background tabs, a busy main thread delays ticks, and a phone that locks its screen stops them. After a 20-minute workout the count can be seconds off, and every pause or skip makes it worse.

The engine never counts. Playback stores a few wall-clock timestamps (`Date.now()`):

| Field           | Meaning                                            |
| --------------- | -------------------------------------------------- |
| `startedAt`     | When the workout started                           |
| `pausedAt`      | When the current pause started, if paused          |
| `pausedTotalMs` | Time spent in earlier pauses                       |
| `offsetMs`      | How far skips have moved the position              |
| `finishedAt`    | When the workout ended, which freezes the position |

The elapsed time is always calculated from them:

```
elapsed = (finishedAt ?? pausedAt ?? now) − startedAt − pausedTotalMs + offsetMs
```

So the position is right on every frame, however late the frame arrives, and a saved state still makes sense after a reload.

## Step 1: build the timeline

`buildTimeline(resolved, { prepSec })` takes a workout whose exercises have been looked up (`resolveWorkout()` in `src/lib/model/`) and returns:

```ts
type Timeline = {
	totalMs: number;
	segments: Segment[]; // back to back, from 0 to totalMs
	alerts: Alert[]; // sorted by time
};

type Segment = {
	startMs: number;
	endMs: number;
	kind: 'prep' | 'work' | 'rest';
	itemIndex?: number; // which exercise in the workout
	side?: 'L' | 'R'; // for holds done on each side
};
```

Every timeline starts with a **prep** segment ("get ready"), 10 seconds by default; `prepSec: 0` leaves it out. Then each mode adds its own segments:

| Mode          | Segments                                                                                                                                                                                                                           |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **EMOM**      | One interval per exercise, cycling through them. A reps exercise fills its interval. A hold is timed, and the rest of the interval becomes rest. A hold that doesn't fit its interval is rejected when the workout is validated.   |
| **AMRAP**     | One work segment for the whole duration. It isn't tied to one exercise: you cycle through all of them at your own pace.                                                                                                            |
| **Intervals** | Each round is one pass over the exercises: work, then rest. A hold lasts its own time instead of the work time. The optional rest between rounds replaces the last rest of each round, and there is no rest after the final block. |

A hold done on each side becomes two segments, left then right.

Segments carry indexes, not text. Turning `itemIndex: 1` into "Goblet squat ×10 · 16 kg" is the job of `src/lib/format/`, so the wording can change without touching the engine.

### Alerts

Alerts are built from the segments and stored as one flat list sorted by time:

```ts
type Alert = {
	atMs: number;
	segmentIndex: number; // the segment the alert is about
	type: 'announce' | 'tick' | 'go' | 'switch' | 'halfway' | 'end';
};
```

| Alert      | When                                                                                 |
| ---------- | ------------------------------------------------------------------------------------ |
| `announce` | 5 s before each work segment, to show or say what's next                             |
| `tick`     | 3, 2 and 1 s before each work segment                                                |
| `go`       | When each work segment starts                                                        |
| `switch`   | When a hold changes from the left side to the right; replaces the countdown and `go` |
| `halfway`  | Halfway through a work segment of 40 s or more                                       |
| `end`      | When the workout ends                                                                |

A flat, sorted list keeps playback simple: to find what should sound in the next two seconds, filter by `atMs`. There's no tree to walk and nothing to recalculate after a pause or a skip.

### Example: a 2-minute EMOM

Two exercises, one per minute, with the 10-second prep:

```
time   0s       10s                     70s                    130s
       |  prep  |  work: exercise 0     |  work: exercise 1     |
alerts  5 announce                  65 announce                130 end
        7 8 9 ticks                 67 68 69 ticks
          10 go                       70 go
                    40 halfway                    100 halfway
```

The alert list for this timeline, in order:

| At   | Alert    | Segment |
| ---- | -------- | ------- |
| 0:05 | announce | 1       |
| 0:07 | tick     | 1       |
| 0:08 | tick     | 1       |
| 0:09 | tick     | 1       |
| 0:10 | go       | 1       |
| 0:40 | halfway  | 1       |
| 1:05 | announce | 2       |
| 1:07 | tick     | 2       |
| 1:08 | tick     | 2       |
| 1:09 | tick     | 2       |
| 1:10 | go       | 2       |
| 1:40 | halfway  | 2       |
| 2:10 | end      | 2       |

## Step 2: play it back

`playback.ts` is a small state machine:

```
idle ──start──▶ running ⇄ paused ──finish──▶ finished
                   (pause / resume)
```

Each action (`start`, `pause`, `resume`, `finish`, `skipForward`, `skipBack`) takes the current state and `now`, and returns a new state. An action that doesn't fit the current status, such as pausing before the start, returns the state unchanged.

`playbackPosition(state, timeline, now)` answers "where am I?":

```ts
type PlaybackPosition = {
	elapsedMs: number;
	segmentIndex: number;
	segmentRemainingMs: number;
	finished: boolean;
};
```

Skipping changes only `offsetMs`:

- **Skip forward** jumps to the start of the next segment.
- **Skip back** jumps to the start of the current segment, or to the previous one if you're less than 2 seconds in.

Both work while paused, and the state stays paused.

## Files

| File                                                         | Role                                                           |
| ------------------------------------------------------------ | -------------------------------------------------------------- |
| `timeline.ts`                                                | The `Timeline`, `Segment` and `Alert` types, and `segmentAt()` |
| `buildTimeline.ts`                                           | Adds the prep and picks the mode's segment builder             |
| `emomSegments.ts`, `amrapSegments.ts`, `intervalSegments.ts` | One builder per mode                                           |
| `holdSegments.ts`                                            | Times a hold, splitting it into left and right                 |
| `alerts.ts`                                                  | Builds the sorted alert list from the segments                 |
| `playback.ts`                                                | The playback state machine and `playbackPosition()`            |
