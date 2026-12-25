export const THEME_CHOICES = ['auto', 'pastel', 'forest', 'aqua'] as const;
export type ThemeChoice = (typeof THEME_CHOICES)[number];

const STORAGE_KEY = 'theme';

// Each theme's base-100 in hex: browsers don't all read oklch in theme-color.
const STATUS_BAR_COLOURS = { pastel: '#ffffff', forest: '#1b1717', aqua: '#1a368b' } as const;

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

	setStatusBarColour(choice);

	try {
		if (choice === 'auto') localStorage.removeItem(STORAGE_KEY);
		else localStorage.setItem(STORAGE_KEY, choice);
	} catch {
		// Storage can be blocked: the theme then lasts until the page is reloaded.
	}
}

// app.html has one theme-color tag for a light device and one for a dark one, which is what 'auto' needs.
function setStatusBarColour(choice: ThemeChoice): void {
	const tags = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
	for (const tag of tags) {
		const autoTheme = tag.media.includes('dark') ? 'forest' : 'pastel';
		tag.content = STATUS_BAR_COLOURS[choice === 'auto' ? autoTheme : choice];
	}
}
