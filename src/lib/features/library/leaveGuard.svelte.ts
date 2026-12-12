import { beforeNavigate, goto } from '$app/navigation';

/**
 * Asks "Discard your changes?" before leaving a form that has some.
 * Create it while a component is setting up, and show a dialog while `asking` is true;
 * Back asks with the browser's own confirm box instead.
 */
export class LeaveGuard {
	asking: boolean = $state(false);
	private allowed = false;
	private leave: (() => void) | undefined;

	constructor(private hasChanges: () => boolean) {
		beforeNavigate((navigation) => {
			if (this.allowed || !hasChanges()) return;

			// Closing the tab or reloading: cancelling makes the browser ask "Leave site?" instead.
			if (navigation.type === 'leave') return navigation.cancel();

			// Back: undoing it is a history step, and the browser closes any dialog during one.
			if (navigation.type === 'popstate') {
				if (confirm('Discard your changes?')) this.allowed = true;
				else navigation.cancel();
				return;
			}

			navigation.cancel();
			const { to } = navigation;
			// eslint-disable-next-line svelte/no-navigation-without-resolve -- the URL the app was already going to
			this.leave = () => to && void goto(to.url);
			this.asking = true;
		});
	}

	/** For the form's own Cancel button: leaves at once without changes, otherwise asks first. */
	leaveWith(leave: () => void): void {
		if (!this.hasChanges()) return leave();
		this.leave = leave;
		this.asking = true;
	}

	/** Lets navigations through without asking: after a save or a delete. */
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
