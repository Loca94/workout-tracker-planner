# Local-first data

Your exercises, your workouts, the workout in progress and the ones you have finished are stored in the browser, in IndexedDB. There is no server database and no account: every screen reads and writes on the device.

## Why local-first

- **The data is small and personal.** A few dozen exercises and some workouts for one person fit easily on the device.
- **No waiting on a network.** A save is a local write, so there is no request that can be slow or fail halfway through a workout.
- **Nothing to sign up for.** The app is ready on the first visit, with starter exercises and workouts.

The other side of it: the data lives in one browser on one device. There is no sync, so clearing the site's data removes it. The browser can also remove it on its own, when the device runs short of space or, in Safari, when the site hasn't been visited for a while. After your first save the app asks the browser to keep the storage (`navigator.storage.persist()`). The browser may say no, and Safari doesn't document that a yes covers the unvisited-site rule. Once opened, the app also works without a connection: see [Installable and offline](pwa.md).

The backup is a file you make yourself: Settings → Your data exports the exercises, workouts, sessions and settings as one JSON file, and imports one back. Import shows what the file holds, then either merges it (the file's copy wins where an id exists in both) or replaces what is on the device. A file with any invalid record is rejected whole, and so is one that would leave a workout without its exercise. Import is off while a workout is unfinished.

## Dexie

IndexedDB's own API is built on requests and events. [Dexie](https://dexie.org) wraps it in promises and adds two things the app relies on: transactions written as plain `async` functions, and **live queries**.

The database is defined in `src/lib/storage/db.ts`:

| Table           | Holds                                                                         |
| --------------- | ----------------------------------------------------------------------------- |
| `exercises`     | Exercises, each with its variations inside the same record                    |
| `workouts`      | Workouts, which point to exercises and variations by id                       |
| `seededIds`     | The ids of the starter data already added                                     |
| `activeSession` | The workout in progress: one record at most (see [Resume](#resume-a-workout)) |
| `sessions`      | Finished workouts                                                             |
| `settings`      | The Settings page's choices: one record, with the defaults when none is saved |

Every table is keyed by `id` and has no other index. The lists are small, so they are sorted by name in JavaScript.

Each change to the tables is a new `this.version(n)` next to the earlier ones, which lets Dexie upgrade a database that already exists without losing what's in it.

The theme you pick is the exception, and not in the database: it is one value in `localStorage`, so it can be applied before the page is drawn.

## The repository layer

Only `src/lib/storage/` talks to Dexie. The rest of the app calls plain functions such as `listWorkouts()` or `saveExercise()`, and never sees a table. The [layer rules](../eslint.config.js) keep `storage/` dependent on `model/` alone.

### Writes are checked first

A record is validated before it is stored, so the database can't hold something the app can't play:

- `saveExercise` and `saveWorkout` parse the record with its Zod schema from `model/`.
- `saveWorkout` also looks up every exercise and variation the workout names.
- An exercise or a variation that a workout uses can't be removed. The message names the workouts.

The check and the write happen in one transaction, so nothing can change in between.

A refused write is an expected outcome, not an exception. It returns a result that the form shows as it is:

```ts
type WriteResult = { ok: true } | { ok: false; problems: string[] };
```

Only real failures, such as IndexedDB being unavailable, throw.

### Screens update by themselves

`LiveQuery` (`storage/liveQuery.svelte.ts`) turns a Dexie live query into Svelte state. A screen asks for the data once:

```ts
const exercises = new LiveQuery(listExercises);
```

`exercises.current` is `undefined` until the first result, then updates after every write that touches what the query read. Saving, duplicating or deleting needs no manual refresh.

The workout page is the exception. It reads the workout once, when it opens, so a running timer never changes under you. It is also rendered only in the browser (`ssr = false`), because the server can't read the device's database.

## Starter data

On first use the app adds starter exercises and a few workouts (`src/lib/model/seed/`). The seed runs on every start, before the first page shows, and `seededIds` remembers what it has already added:

- a new starter exercise, variation or workout is added once;
- your edits to a starter record are never overwritten;
- what you delete doesn't come back.

## Resume a workout

A phone can reload a page at any moment: an accidental swipe, or the system reclaiming memory. So the workout in progress is saved on every action (start, pause, skip, round done) and every 5 seconds while it runs. The record holds:

| Field          | Why                                                                       |
| -------------- | ------------------------------------------------------------------------- |
| `enriched`     | A copy of the workout with its exercise names, as it was when you started |
| `playback`     | The [timestamps](timer-engine.md) the position is calculated from         |
| `roundMarksMs` | The AMRAP rounds counted so far                                           |
| `savedAt`      | When the record was last written                                          |

Home then shows an "Unfinished workout" card, and the workout page offers **Resume** or **Discard**.

- **Time away doesn't count.** The restored workout is paused at `savedAt`, so you pick up at most 5 seconds behind where you were.
- **You resume what you started**, even if the workout was edited or deleted since. That is why the record holds a copy and not just the workout's id.
- **Resume takes a tap on the workout page**, which also turns the sound back on: browsers only allow audio to start inside a tap.

The record is removed once a finished workout is in the history, when you discard it, or when you leave the workout page on purpose. There is only one, so starting another workout replaces it. A record older than 6 hours is ignored.

## Finished workouts

A workout is saved to `sessions` as soon as it ends, so closing the app straight away doesn't lose it. It is `completed` when the timer ran to the end, and `abandoned` when you stopped it with End. Leaving the workout page saves nothing.

The finished screen then edits that saved record: the extra reps of an AMRAP, how hard it felt (1 to 5), notes and the loads you actually used. Every change is written at once, so there is no Save button, and **Delete session** removes the record. A corrected load changes the history only, not the workout.

**History** lists the sessions by week, newest first, with each week's number of sessions and minutes. A week starts on Monday, and a session belongs to the day it started.

A row opens the session: its exercises, the round durations of an AMRAP, and the same fields as the finished screen, saved the same way. So you can correct a mistake, or delete the session, at any time.

Both screens say **New personal record** when a full session (completed, with no interval skipped) beats every earlier full session of the same plan: the same workout, settings and exercises, with loads left out so going heavier stays comparable. It must have no exercise lighter than in those sessions, and either more rounds (then more extra reps) in an AMRAP, or at least one exercise heavier in an EMOM or Intervals workout. The first session of a plan sets the bar. Records aren't stored: they're worked out from the history each time, so correcting or deleting a session updates them.

A session's page in History also charts **Progress** over the last 20 completed sessions of the same plan: rounds and average round time for an AMRAP, volume (kg × reps) for an EMOM or Intervals workout. Each chart has a **Show data** table with the exact values.

**Stats** adds up the same sessions, including the ones you ended early: your current and longest streak of weeks, the volume and minutes of each of the last 12 weeks, and the 10 exercises with the most volume in those weeks (bodyweight exercises have none, so they follow, ranked by reps), each with the heaviest kettlebell you used. An exercise's variations count together. Picking a week, on the chart or with the arrows, also sets the week of **Muscle groups**: every completed interval or AMRAP round of an exercise is a set, worth 1 for its primary muscles and 0.5 for its secondary ones. Holds and bodyweight exercises count too, and the muscles are the ones the exercise had when you played it.

A session holds a copy of what you did: the workout, with each exercise's name, variation, load and muscles as they were when you started. Editing or deleting an exercise later doesn't rewrite your history. It also holds the start and end times, the time trained without pauses, and the result: the round durations of an AMRAP, or the number of intervals completed and which ones were skipped. An interval you leave with Skip forward doesn't count as completed. When the phone was locked at the end, the session still ends when the timer ran out, not when you unlock.

**Home** reads the same records: its contribution graph, the week or month totals, the streak of weeks in a row with a session (a week without one yet doesn't break it until it ends), and the last result on each suggested workout. Home suggests every favourite workout first (the star in Workouts), then the ones trained most recently, up to at least 3.
