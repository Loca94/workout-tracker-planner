export type ButtonVariant = 'primary' | 'secondary' | 'danger';
export type ButtonSize = 'md' | 'compact' | 'xl';

const variants: Record<ButtonVariant, string> = {
	primary: 'bg-accent text-surface',
	secondary: 'bg-surface-raised text-ink',
	danger: 'bg-danger text-surface'
};

// md is already the 56 px minimum tap target; compact keeps that height with less padding, so
// several icon buttons fit in one row on a phone; xl is for the one action that matters mid-workout.
const sizes: Record<ButtonSize, string> = {
	md: 'min-h-14 px-6 text-base',
	compact: 'min-h-14 px-3 text-base',
	xl: 'min-h-20 px-10 text-2xl'
};

const base =
	'inline-flex items-center justify-center gap-2 rounded font-semibold select-none ' +
	'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ' +
	'disabled:opacity-50';

export function buttonVariants(variant: ButtonVariant, size: ButtonSize): string {
	return `${base} ${variants[variant]} ${sizes[size]}`;
}
