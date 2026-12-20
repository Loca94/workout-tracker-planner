import type { Session } from '#lib/model/session.ts';
import { deleteSession, saveSession } from '#lib/storage/sessionRepo.ts';

export class SavedSession {
	current: Session = $state.raw()!;
	/** Undefined until the first save has finished. */
	saved: boolean | undefined = $state();

	constructor(session: Session) {
		this.current = session;
	}

	change(session: Session): void {
		this.current = session;
		void this.save();
	}

	async save(): Promise<boolean> {
		try {
			const result = await saveSession(this.current);
			if (!result.ok) console.error('Session not saved', result.problems);
			this.saved = result.ok;
		} catch (error) {
			console.error('Session not saved', error);
			this.saved = false;
		}

		return this.saved;
	}

	delete(): Promise<void> {
		return deleteSession(this.current.id);
	}
}
