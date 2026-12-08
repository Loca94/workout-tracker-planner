import { on } from 'svelte/events';

/** The page's fullscreen state. Create it while a component is setting up. */
export class Fullscreen {
	/** False on the server and on iPhone, where only video can go fullscreen. */
	supported: boolean = $state(false);
	active: boolean = $state(false);

	constructor() {
		$effect(() => {
			this.supported = document.fullscreenEnabled === true;
			this.active = document.fullscreenElement !== null;
			const stopListening = on(document, 'fullscreenchange', () => {
				this.active = document.fullscreenElement !== null;
			});

			return () => {
				stopListening();
				// Fullscreen belongs to the workout: leaving the page leaves it too.
				if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
			};
		});
	}

	/** Must be called from a tap or a key press: browsers refuse fullscreen otherwise. */
	toggle(): void {
		if (!this.supported) return;

		// The browser may still refuse (a permission policy, an iframe): the button just stays as it is.
		if (document.fullscreenElement) {
			void document.exitFullscreen().catch(() => {});
		} else {
			void document.documentElement.requestFullscreen().catch(() => {});
		}
	}
}
