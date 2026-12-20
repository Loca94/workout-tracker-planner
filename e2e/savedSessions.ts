import type { Page } from '@playwright/test';

/** Read straight from the database: History doesn't show every saved field. */
export function savedSessions(page: Page): Promise<unknown[]> {
	return page.evaluate(
		() =>
			new Promise<unknown[]>((resolve, reject) => {
				const open = indexedDB.open('workout-planner');
				open.onerror = () => reject(open.error);
				open.onsuccess = () => {
					const request = open.result.transaction('sessions').objectStore('sessions').getAll();
					request.onsuccess = () => {
						open.result.close();
						resolve(request.result);
					};
				};
			})
	);
}
