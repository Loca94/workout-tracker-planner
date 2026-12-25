import { registerSW } from 'virtual:pwa-register';

const CHECK_AT_MOST_EVERY_MS = 60 * 60 * 1000;

class AppUpdate {
	waiting: boolean = $state(false);
	private dismissed: boolean = $state(false);
	private activate: (() => Promise<void>) | undefined;

	get showPrompt(): boolean {
		return this.waiting && !this.dismissed;
	}

	start(): void {
		this.activate = registerSW({
			immediate: true,
			onNeedRefresh: () => {
				this.waiting = true;
			},
			onRegisteredSW: (_url, registration) => {
				if (registration) checkWhenTheAppComesBack(registration);
			}
		});
	}

	async reload(): Promise<void> {
		await this.activate?.();
	}

	later(): void {
		this.dismissed = true;
	}
}

// The browser checks only on a full page load, and an installed app resumed from the background doesn't do one.
function checkWhenTheAppComesBack(registration: ServiceWorkerRegistration): void {
	let lastCheck = Date.now();

	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState !== 'visible') return;
		if (Date.now() - lastCheck < CHECK_AT_MOST_EVERY_MS) return;

		lastCheck = Date.now();
		registration.update().catch(() => {
			// Offline: the next return to the app tries again.
		});
	});
}

export const appUpdate = new AppUpdate();
