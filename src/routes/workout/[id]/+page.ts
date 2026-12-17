import { error } from '@sveltejs/kit';
import { buildTimeline } from '#lib/engine/buildTimeline.ts';
import { enrichWorkout } from '#lib/model/enrichWorkout.ts';
import { listExercises } from '#lib/storage/exerciseRepo.ts';
import { applyStarterData } from '#lib/storage/starterData.ts';
import { getWorkout } from '#lib/storage/workoutRepo.ts';
import type { PageLoad } from './$types';

// The workouts live in this browser's database, which the server can't read.
export const ssr = false;

// Read once: a running timeline never changes under you, even if the workout is edited.
export const load: PageLoad = async ({ params }) => {
	await applyStarterData();

	const [workout, exercises] = await Promise.all([getWorkout(params.id), listExercises()]);
	if (!workout) error(404, 'Workout not found');

	const result = enrichWorkout(workout, exercises);
	if (!result.ok) error(500, result.problems.join('\n'));

	return { enriched: result.enriched, timeline: buildTimeline(result.enriched) };
};
