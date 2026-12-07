import { on } from 'svelte/events';
import { createSubscriber } from 'svelte/reactivity';

export type WakeLockStatus = 'off' | 'on' | 'unsupported' | 'refused';

const subscribeToVisibility = createSubscriber((update) =>
	on(document, 'visibilitychange', update)
);

function pageIsVisible(): boolean {
	subscribeToVisibility();
	return document.visibilityState === 'visible';
}

/** Keeps the screen on while `active()` is true. Create it while a component is setting up. */
export class ScreenWakeLock {
	status: WakeLockStatus = $state('off');

	constructor(active: () => boolean) {
		// Browsers drop the lock whenever the page is hidden, so it is requested again on return.
		$effect(() => {
			if (!active() || !pageIsVisible()) return;
			return this.hold();
		});
	}

	private hold(): (() => void) | undefined {
		if (!('wakeLock' in navigator)) {
			this.status = 'unsupported';
			return;
		}

		let sentinel: WakeLockSentinel | undefined;
		let stopped = false;

		navigator.wakeLock.request('screen').then(
			(acquired) => {
				// Stopped while the request was pending: let go of the lock straight away.
				if (stopped) {
					void acquired.release();
					return;
				}
				sentinel = acquired;
				this.status = 'on';
			},
			() => (this.status = 'refused')
		);

		return () => {
			stopped = true;
			void sentinel?.release();
			this.status = 'off';
		};
	}
}
