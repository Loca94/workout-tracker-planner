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

export class ScreenWakeLock {
	status: WakeLockStatus = $state('off');

	constructor(active: () => boolean) {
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
