import { error } from '@sveltejs/kit';
import { sampleWorkouts } from '#lib/model/sampleWorkouts.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const workout = sampleWorkouts.find((sample) => sample.id === params.id);
	if (!workout) error(404, 'Workout not found');

	return { workout };
};
