<script lang="ts">
	import { buildTimeline } from '#lib/engine/buildTimeline.ts';
	import type { Segment, SegmentKind, Timeline } from '#lib/engine/timeline.ts';
	import { formatClock } from '#lib/format/clock.ts';
	import { itemLabel } from '#lib/format/itemLabel.ts';
	import { enrichWorkout, type EnrichedWorkout } from '#lib/model/enrichWorkout.ts';
	import { seedExercises } from '#lib/model/seed/index.ts';
	import { seedWorkouts } from '#lib/model/seed/workouts.ts';

	type Inspection =
		{ ok: true; enriched: EnrichedWorkout; timeline: Timeline } | { ok: false; message: string };

	let workoutId = $state(seedWorkouts[0].id);

	const inspection = $derived(inspect(workoutId));

	function inspect(id: string): Inspection {
		const workout = seedWorkouts.find((sample) => sample.id === id);
		if (!workout) return { ok: false, message: `No sample workout "${id}"` };

		const result = enrichWorkout(workout, seedExercises);
		if (!result.ok) return { ok: false, message: result.problems.join('\n') };

		try {
			return { ok: true, enriched: result.enriched, timeline: buildTimeline(result.enriched) };
		} catch (problem) {
			return { ok: false, message: problem instanceof Error ? problem.message : String(problem) };
		}
	}

	const kindColour: Record<SegmentKind, string> = {
		prep: 'bg-warning',
		work: 'bg-success',
		rest: 'bg-info'
	};

	function describe(segment: Segment, enriched: EnrichedWorkout): string {
		if (segment.kind === 'prep') return 'Get ready';
		if (segment.kind === 'rest') return 'Rest';
		if (segment.itemIndex === undefined) return enriched.items.map(itemLabel).join(', ');
		return itemLabel(enriched.items[segment.itemIndex]);
	}

	function percent(ms: number, timeline: Timeline): string {
		return `${(ms / timeline.totalMs) * 100}%`;
	}
</script>

<svelte:head>
	<title>Timeline inspector</title>
</svelte:head>

<main class="mx-auto max-w-5xl space-y-6 p-4">
	<h1 class="text-2xl font-bold">Timeline inspector</h1>

	<label class="flex flex-col gap-1">
		<span class="text-sm font-medium">Sample workout</span>
		<select bind:value={workoutId} class="select w-full">
			{#each seedWorkouts as workout (workout.id)}
				<option value={workout.id}>{workout.name} ({workout.mode})</option>
			{/each}
		</select>
	</label>

	{#if !inspection.ok}
		<p role="alert" class="alert alert-soft whitespace-pre-line alert-error">
			{inspection.message}
		</p>
	{:else}
		{@const { timeline, enriched } = inspection}

		<p>
			Total <strong>{formatClock(timeline.totalMs)}</strong> · {timeline.segments.length} segments ·
			{timeline.alerts.length} alerts
		</p>

		<div class="relative">
			<div class="flex h-12 overflow-hidden rounded-field border border-base-300">
				{#each timeline.segments as segment, index (index)}
					<div
						class="{kindColour[segment.kind]} border-r border-base-100 last:border-r-0"
						style:width={percent(segment.endMs - segment.startMs, timeline)}
						title="{describe(segment, enriched)} ({formatClock(segment.startMs)}–{formatClock(
							segment.endMs
						)})"
					></div>
				{/each}
			</div>
			{#each timeline.alerts as alert, index (index)}
				<div
					class="absolute top-0 h-12 w-0.5 bg-base-content"
					style:left={percent(alert.atMs, timeline)}
					title="{alert.type} at {formatClock(alert.atMs)}"
				></div>
			{/each}
		</div>

		<section>
			<h2 class="mb-2 text-lg font-semibold">Segments</h2>
			<table class="table table-sm">
				<thead>
					<tr>
						<th>#</th>
						<th>Start</th>
						<th>End</th>
						<th>Kind</th>
						<th>Side</th>
						<th>Item</th>
					</tr>
				</thead>
				<tbody class="tabular-nums">
					{#each timeline.segments as segment, index (index)}
						<tr>
							<td>{index}</td>
							<td>{formatClock(segment.startMs)}</td>
							<td>{formatClock(segment.endMs)}</td>
							<td>{segment.kind}</td>
							<td>{segment.side ?? ''}</td>
							<td>{describe(segment, enriched)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</section>

		<section>
			<h2 class="mb-2 text-lg font-semibold">Alerts</h2>
			{#if timeline.alerts.length === 0}
				<p class="text-sm text-base-content/70">No alerts yet.</p>
			{:else}
				<table class="table table-sm">
					<thead>
						<tr>
							<th>At</th>
							<th>Type</th>
							<th>Segment</th>
						</tr>
					</thead>
					<tbody class="tabular-nums">
						{#each timeline.alerts as alert, index (index)}
							<tr>
								<td>{formatClock(alert.atMs)}</td>
								<td>{alert.type}</td>
								<td>{alert.segmentIndex}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{/if}
		</section>

		<details class="collapse-arrow collapse bg-base-200">
			<summary class="collapse-title font-semibold">Raw JSON</summary>
			<pre class="collapse-content overflow-x-auto text-xs">{JSON.stringify(
					timeline,
					null,
					2
				)}</pre>
		</details>
	{/if}
</main>
