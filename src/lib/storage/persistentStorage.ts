let asked = false;

// Called after a save, not on the first visit: Firefox shows the user a permission prompt.
export function askToKeepStorage(): void {
	if (asked || !navigator.storage?.persist) return;

	asked = true;
	// Not awaited: the save mustn't wait for an answer to that prompt.
	void navigator.storage.persist();
}
