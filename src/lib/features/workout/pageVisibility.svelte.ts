import { on } from 'svelte/events';
import { createSubscriber } from 'svelte/reactivity';

const subscribeToVisibility = createSubscriber((update) =>
	on(document, 'visibilitychange', update)
);

export function pageIsVisible(): boolean {
	subscribeToVisibility();
	return document.visibilityState === 'visible';
}
