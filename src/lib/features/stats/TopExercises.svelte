<script lang="ts">
	import LoadMark from '#lib/features/bell/LoadMark.svelte';
	import { muscleLevels } from '#lib/features/body/muscleLevels.ts';
	import { kilogramsLabel } from '#lib/format/kilogramsLabel.ts';
	import { repsLabel } from '#lib/format/repsLabel.ts';
	import type { Session } from '#lib/model/session.ts';
	import { RECENT_WEEKS } from './recentSessions';
	import { topExercises } from './topExercises';

	type Props = { sessions: Session[]; today: Date };

	let { sessions, today }: Props = $props();

	const exercises = $derived(topExercises(sessions, today));
	const mostVolumeKg = $derived(exercises[0]?.volumeKg);
</script>

{#if exercises.length > 0}
	<section class="space-y-5">
		<div>
			<div class="flex flex-wrap items-baseline justify-between gap-x-4">
				<h2 class="text-lg font-bold">Top exercises</h2>
				<p class="text-sm text-base-content/70">Last {RECENT_WEEKS} weeks</p>
			</div>
			<p class="text-sm text-base-content/70">
				By volume, then by reps. The kettlebell is the heaviest you used.
			</p>
		</div>

		<ol aria-label="Top exercises" class="space-y-5">
			{#each exercises as exercise (exercise.exerciseId)}
				<li class="flex items-center gap-4">
					<LoadMark
						kg={exercise.heaviestKg}
						levels={muscleLevels(exercise.muscles)}
						class="h-12 w-10"
					/>
					<div class="min-w-0 flex-1">
						<p class="flex items-baseline justify-between gap-4">
							<span class="min-w-0 text-lg leading-snug font-semibold">{exercise.exerciseName}</span
							>
							<span class="shrink-0 text-xl type-number">
								{exercise.volumeKg > 0
									? kilogramsLabel(exercise.volumeKg)
									: repsLabel(exercise.reps)}
							</span>
						</p>
						{#if exercise.volumeKg > 0}
							<div class="mt-1.5 flex items-center gap-3">
								<div aria-hidden="true" class="h-2 flex-1 rounded-xs bg-base-content/10">
									<div
										class="h-full rounded-xs bg-chart"
										style:width="{(exercise.volumeKg / mostVolumeKg) * 100}%"
									></div>
								</div>
								<span class="w-20 text-right text-sm text-base-content/70 tabular-nums">
									{repsLabel(exercise.reps)}
								</span>
							</div>
						{/if}
					</div>
				</li>
			{/each}
		</ol>
	</section>
{/if}
