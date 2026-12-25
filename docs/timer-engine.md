# Timer engine

The timer engine turns a workout into a schedule and keeps track of where you are in it. It lives in `src/lib/engine/`. It is plain TypeScript with no Svelte and no display text. Everything except the sound is pure, so it is unit-tested with plain numbers; the sound is a thin Web Audio layer on top (step 3).

It works in three steps:

1. **Build** the whole timeline up front, before the workout starts.
2. **Play** it back: work out the current position from the clock whenever the screen needs it.
3. **Sound** the alerts on the audio clock, a couple of seconds ahead.

## Why timestamps instead of `setInterval`

A timer that adds one second on every `setInterval` tick drifts. Browsers throttle timers in background tabs, a busy main thread delays ticks, and a phone that locks its screen stops them. After a 20-minute workout the count can be seconds off, and every pause or skip makes it worse.

The engine never counts. Playback stores a few wall-clock timestamps (`Date.now()`):

| Field           | Meaning                                            |
| --------------- | -------------------------------------------------- |
| `startedAt`     | When the workout started                           |
| `pausedAt`      | When the current pause started, if paused          |
| `pausedTotalMs` | Time spent in earlier pauses                       |
| `skipOffsetMs`  | How far skips have moved the position              |
| `finishedAt`    | When the workout ended, which freezes the position |

The elapsed time is always calculated from them:

```
elapsed = (finishedAt ?? pausedAt ?? now) − startedAt − pausedTotalMs + skipOffsetMs
```

So the position is right on every frame, however late the frame arrives, and a saved state still makes sense after a reload.

## Step 1: build the timeline

`buildTimeline(enriched, { prepSec, disabledAlerts })` takes a workout whose exercises have been looked up (`enrichWorkout()` in `src/lib/model/`) and returns:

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

Every timeline starts with a **prep** segment ("get ready"), 10 seconds by default; `prepSec: 0` leaves it out. The workout page passes the Settings page's choices: a prep of 5, 10 or 15 s, and the alert types switched off. The prep length is locked while an unfinished workout is saved, because a resumed workout is replayed from its elapsed time and a different prep would move that position. Then each mode adds its own segments:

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

An alert type that is switched off in Settings is left out of the list when the timeline is built, so the scheduler never sees it.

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

Skipping changes `skipOffsetMs`:

- **Skip forward** jumps to the start of the next segment.
- **Skip back** jumps to the start of the current segment, or to the previous one if you're less than 2 seconds in.

Both work while paused, and the state stays paused.

Leaving a work segment with Skip forward also adds it to `skippedSegments`; skipping back to it takes it out again. `playedIntervals()` uses that list, so a skipped interval isn't counted as completed. A hold on each side counts as skipped if either side was.

`activeMs(state, now)` is the time actually trained: from the start to now (or to the finish), minus the pauses. Skipped time doesn't count, and neither does time after the end: `finish` dates the end to when the timeline ran out, even if a locked phone notices it much later. The finished screen shows it as the total time.

### AMRAP rounds

An AMRAP's timeline is one long work segment: the rounds are yours to count. Each "Round done" tap stores a **mark**, the workout-clock time of the tap (`elapsedMs` from `playbackPosition`), so a pause never makes a round longer. `rounds.ts` works on that list of marks:

- `addRoundMark(marks, elapsedMs)` adds a mark, but ignores one less than a second after the previous mark (a double tap).
- `removeLastRoundMark(marks)` drops the latest mark.
- `roundStats(marks, workStartMs)` gives the round count, the last round's duration and the average round duration. The first round is measured from the end of the prep (`workStartMs(timeline)`).
- `roundDurations(marks, workStartMs)` lists the duration of every full round, and `fastestAndSlowest(durations)` picks the fastest and slowest of them (the earlier round on a tie; nothing with fewer than two rounds or when all are equal). The finished screen uses them for the list of round durations.

The unfinished last round has no duration of its own: on the finished screen you enter the reps you did in it, and the result reads "5 rounds + 12 reps".

The marks are kept apart from the playback state: a round tap changes nothing about where the workout is, so the alerts carry on untouched.

## Step 3: sound the alerts

`setTimeout` is a poor metronome: a busy or hidden page fires it late. Web Audio has its own clock (`AudioContext.currentTime`), and a sound scheduled on it plays on time even if the page is busy. So `alertScheduler.ts` doesn't play alerts when they're due. It schedules them a little ahead:

- Every 250 ms it takes the alerts in the next 2 s (`alertsInWindow`, pure and unit-tested) and schedules each one at `currentTime + (atMs − elapsed) / 1000`.
- It remembers which alerts are already scheduled, so none is scheduled twice.
- `playAlerts(timeline, context, playback)` follows one playback state and returns a stop function. Stopping cancels the sounds that haven't started yet; a beep that has already started plays to the end. The workout page runs it in a Svelte `$effect`, so any change (pause, resume, skip, mute, finish) stops it and starts it again from the new position. Alerts before the new position are skipped.

`alertSound.ts` gives each alert type its own voice: a few short oscillator beeps, with no audio files. Browsers only allow audio to start inside a tap, so the `AudioContext` is created on the Start tap and unlocked by playing one silent sample, which iOS needs. Without Web Audio the workout runs silently.

The screen and the phone signal the main changes too, which matters when the beeps are muted (or silenced by an iPhone's silent switch). On every frame the workout page asks `alertsPassed(alerts, previous, current)` which alerts the clock passed since the previous frame. After a start, resume or skip the previous frame is reset to the new position, so the alert there still fires and none before it. A gap of more than a second between frames means the page was hidden, so those alerts are dropped: nobody saw them. The page then (`features/workout/alertCues.svelte.ts`):

- flashes the whole screen for 300 ms on `go` and `switch`, and on `end` too when muted;
- vibrates on `go` (200 ms), `switch` (two short pulses) and `end` (three pulses), muted or not. Only Android browsers vibrate; iPhones can't from the web.

An alert type switched off in Settings is not in the timeline, so it doesn't flash or vibrate either.

The screen also has to stay on. That part isn't in the engine: it lives with the workout page (`features/workout/screenWakeLock.svelte.ts`), because it is pure browser lifecycle. A Svelte `$effect` holds a screen wake lock while the workout is running or paused and the page is visible, and releases it otherwise; page visibility is made reactive with `createSubscriber`. Browsers drop the lock whenever the page is hidden, so the effect requests it again on return. Where the API is missing or the request is refused, the Timer shows a "Keep your screen on" hint.

## Files

| File                                                         | Role                                                                           |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `timeline.ts`                                                | The `Timeline`, `Segment` and `Alert` types, `segmentAt()` and `workStartMs()` |
| `buildTimeline.ts`                                           | Adds the prep, picks the mode's segment builder and drops the disabled alerts  |
| `emomSegments.ts`, `amrapSegments.ts`, `intervalSegments.ts` | One builder per mode                                                           |
| `holdSegments.ts`                                            | Times a hold, splitting it into left and right                                 |
| `alerts.ts`                                                  | Builds the sorted alert list from the segments                                 |
| `playback.ts`                                                | The playback state machine and `playbackPosition()`                            |
| `playedIntervals.ts`                                         | Counts the completed intervals and lists the skipped ones                      |
| `rounds.ts`                                                  | AMRAP round marks, undo, round durations and the fastest / slowest round       |
| `alertScheduler.ts`                                          | Plays the alerts on the audio clock (`playAlerts()`); `alertsInWindow()`       |
| `alertSound.ts`                                              | The alert voices and the unlocked `AudioContext`                               |
| `alertsPassed.ts`                                            | The alerts the clock passed between two frames, for the flash and vibration    |
