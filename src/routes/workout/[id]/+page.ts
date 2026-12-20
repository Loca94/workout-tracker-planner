import { error } from '@sveltejs/kit';
import { buildTimeline } from '#lib/engine/buildTimeline.ts';
import { enrichWorkout } from '#lib/model/enrichWorkout.ts';
import { getActiveSession } from '#lib/storage/activeSessionRepo.ts';
import { listExercises } from '#lib/storage/exerciseRepo.ts';
import { applyStarterData } from '#lib/storage/starterData.ts';
import { getWorkout } from '#lib/storage/workoutRepo.ts';
import type { PageLoad } from './$types';

export const ssr = false;

export const load: PageLoad = async ({ params }) => {
	const saved = await getActiveSession(Date.now());

	if (saved?.enriched.workout.id === params.id) {
		return { enriched: saved.enriched, timeline: buildTimeline(saved.enriched), saved };
	}

	await applyStarterData();

	const [workout, exercises] = await Promise.all([getWorkout(params.id), listExercises()]);
	if (!workout) error(404, 'Workout not found');

	const result = enrichWorkout(workout, exercises);
	if (!result.ok) error(500, result.problems.join('\n'));

	return { enriched: result.enriched, timeline: buildTimeline(result.enriched) };
};
