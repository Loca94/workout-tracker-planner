import { beforeNavigate, goto } from '$app/navigation';

export class LeaveGuard {
	asking: boolean = $state(false);
	private allowed = false;
	private leave: (() => void) | undefined;

	constructor(private hasChanges: () => boolean) {
		beforeNavigate((navigation) => {
			if (this.allowed || !hasChanges()) return;

			const askBrowserToConfirmLeaving = () => navigation.cancel();
			if (navigation.type === 'leave') return askBrowserToConfirmLeaving();

			// Not the page's dialog: undoing Back is a history step, and the browser closes dialogs during one.
			if (navigation.type === 'popstate') {
				if (confirm('Discard your changes?')) this.allowed = true;
				else navigation.cancel();
				return;
			}

			navigation.cancel();
			const intendedDestination = navigation.to;
			// eslint-disable-next-line svelte/no-navigation-without-resolve
			this.leave = () => intendedDestination && void goto(intendedDestination.url);
			this.asking = true;
		});
	}

	leaveWith(leave: () => void): void {
		if (!this.hasChanges()) return leave();
		this.leave = leave;
		this.asking = true;
	}

	allow(): void {
		this.allowed = true;
	}

	discard(): void {
		this.asking = false;
		this.allowed = true;
		this.leave?.();
	}

	stay(): void {
		this.asking = false;
		this.leave = undefined;
	}
}
