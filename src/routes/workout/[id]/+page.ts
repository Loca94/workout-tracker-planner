import { error } from '@sveltejs/kit';
import { buildTimeline } from '#lib/engine/buildTimeline.ts';
import { enrichWorkout } from '#lib/model/enrichWorkout.ts';
import { sampleExercises } from '#lib/model/sampleExercises.ts';
import { sampleWorkouts } from '#lib/model/sampleWorkouts.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const workout = sampleWorkouts.find((sample) => sample.id === params.id);
	if (!workout) error(404, 'Workout not found');

	const result = enrichWorkout(workout, sampleExercises);
	if (!result.ok) error(500, result.problems.join('\n'));

	return { enriched: result.enriched, timeline: buildTimeline(result.enriched) };
};
