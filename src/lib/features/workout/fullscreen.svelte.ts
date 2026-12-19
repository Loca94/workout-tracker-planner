import { on } from 'svelte/events';

export class Fullscreen {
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
				if (document.fullscreenElement) exitFullscreen();
			};
		});
	}

	toggle(): void {
		if (!this.supported) return;

		if (document.fullscreenElement) {
			exitFullscreen();
		} else {
			void document.documentElement.requestFullscreen().catch(ignoreRefusal);
		}
	}
}

function exitFullscreen(): void {
	void document.exitFullscreen().catch(ignoreRefusal);
}

function ignoreRefusal(): void {}
