import { dev } from '$app/env';
import { DEV_PAGES } from '$app/env/public';
import { error } from '@sveltejs/kit';

// Server-rendered, so a production build answers with a real 404 status.
export const ssr = true;

export function load() {
	if (!dev && !DEV_PAGES) {
		error(404, 'Not found');
	}
}
