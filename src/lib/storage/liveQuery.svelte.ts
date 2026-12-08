import { liveQuery } from 'dexie';

/**
 * The latest result of a database read, re-run whenever the tables it read change.
 * Create it while a component is setting up; it stops listening when the component goes away.
 *
 * Dexie runs the query outside this component's effect, so reactive values it reads
 * (a route param) don't re-run it: re-create the component instead, for example with {#key}.
 */
export class LiveQuery<T> {
	/** Undefined until the first result arrives. */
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
