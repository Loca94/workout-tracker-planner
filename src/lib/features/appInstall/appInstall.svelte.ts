import { isAppleMobile } from '#lib/features/appleMobile.ts';

// Chromium only: not in TypeScript's DOM types.
type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void> };

export type InstallOption = 'installed' | 'button' | 'appleShareMenu' | 'browserMenu';

class AppInstall {
	private installed: boolean = $state(false);
	private appleMobile: boolean = $state(false);
	private offer: BeforeInstallPromptEvent | undefined = $state.raw();

	get option(): InstallOption {
		if (this.installed) return 'installed';
		if (this.offer) return 'button';
		if (this.appleMobile) return 'appleShareMenu';
		return 'browserMenu';
	}

	// Called at startup: the browser's offer can come before the Settings page is opened.
	start(): void {
		this.installed = isRunningInstalled();
		this.appleMobile = isAppleMobile(navigator.userAgent, navigator.maxTouchPoints);

		window.addEventListener('beforeinstallprompt', (event) => {
			// Keeps the offer for the Install button instead of the browser's own banner.
			event.preventDefault();
			this.offer = event as BeforeInstallPromptEvent;
		});
		window.addEventListener('appinstalled', () => {
			this.installed = true;
			this.offer = undefined;
		});
	}

	async install(): Promise<void> {
		const offer = this.offer;
		// An offer can be shown once; the browser sends a new one if this one is dismissed.
		this.offer = undefined;
		await offer?.prompt();
	}
}

function isRunningInstalled(): boolean {
	const iosHomeScreen = 'standalone' in navigator && navigator.standalone === true;
	return iosHomeScreen || matchMedia('(display-mode: standalone)').matches;
}

export const appInstall = new AppInstall();
