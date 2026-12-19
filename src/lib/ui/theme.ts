export const THEME_CHOICES = ['auto', 'pastel', 'forest', 'aqua'] as const;
export type ThemeChoice = (typeof THEME_CHOICES)[number];

const STORAGE_KEY = 'theme';

export function savedTheme(): ThemeChoice {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		return THEME_CHOICES.find((choice) => choice === saved) ?? 'auto';
	} catch {
		return 'auto';
	}
}

export function applyTheme(choice: ThemeChoice): void {
	if (choice === 'auto') delete document.documentElement.dataset.theme;
	else document.documentElement.dataset.theme = choice;

	try {
		if (choice === 'auto') localStorage.removeItem(STORAGE_KEY);
		else localStorage.setItem(STORAGE_KEY, choice);
	} catch {
		// Storage can be blocked: the theme then lasts until the page is reloaded.
	}
}
