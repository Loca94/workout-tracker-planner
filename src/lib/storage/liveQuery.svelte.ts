import { liveQuery } from 'dexie';

// Dexie runs the query outside Svelte's effects: a change to a reactive value it reads (a route
// param) doesn't re-run it, so re-create the component instead, for example with {#key}.
export class LiveQuery<T> {
	current: T | undefined = $state.raw();
	error: unknown = $state.raw();

	constructor(query: () => Promise<T>) {
		$effect(() => {
			const subscription = liveQuery(query).subscribe({
				next: (value) => {
					this.current = value;
					this.error = undefined;
				},
				error: (error: unknown) => {
					this.error = error;
				}
			});

			return () => subscription.unsubscribe();
		});
	}
}
