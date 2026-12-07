export type WakeLockStatus = 'off' | 'on' | 'unsupported' | 'refused';

export type ScreenWakeLock = {
	acquire: () => void;
	release: () => void;
};

/**
 * Keeps the screen on between `acquire` and `release`. The browser drops the lock whenever the
 * page is hidden, so it is requested again each time the page becomes visible.
 */
export function createWakeLock(onStatus: (status: WakeLockStatus) => void): ScreenWakeLock {
	let wanted = false;
	let sentinel: WakeLockSentinel | undefined;

	async function request(): Promise<void> {
		if (!('wakeLock' in navigator)) {
			onStatus('unsupported');
			return;
		}
		if (sentinel && !sentinel.released) return;

		try {
			const acquired = await navigator.wakeLock.request('screen');
			// Released while the request was pending: let go of the lock straight away.
			if (!wanted) {
				void acquired.release();
				return;
			}
			sentinel = acquired;
			onStatus('on');
		} catch {
			onStatus('refused');
		}
	}

	function onVisibilityChange(): void {
		if (document.visibilityState === 'visible') void request();
	}

	return {
		acquire: () => {
			if (wanted) return;
			wanted = true;
			document.addEventListener('visibilitychange', onVisibilityChange);
			void request();
		},
		release: () => {
			if (!wanted) return;
			wanted = false;
			document.removeEventListener('visibilitychange', onVisibilityChange);
			void sentinel?.release();
			sentinel = undefined;
			onStatus('off');
		}
	};
}
