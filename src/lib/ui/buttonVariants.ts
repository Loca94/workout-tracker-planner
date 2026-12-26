export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'dashed' | 'danger';
export type ButtonSize = 'md' | 'compact' | 'xl';

const variants: Record<ButtonVariant, string> = {
	primary: 'btn-primary',
	secondary: 'btn-quiet',
	ghost: 'btn-ghost',
	dashed: 'btn-dash border-base-content/40',
	danger: 'btn-error'
};

// btn-xl is the 56 px minimum tap target; compact keeps that height with less padding, so
// several icon buttons fit in one row on a phone; xl is for the one action that matters mid-workout.
const sizes: Record<ButtonSize, string> = {
	md: 'btn-xl px-6 text-base',
	compact: 'btn-xl px-3 text-base',
	xl: 'btn-xl h-20 px-10 text-2xl'
};

export function buttonVariants(variant: ButtonVariant, size: ButtonSize): string {
	return `btn ${variants[variant]} ${sizes[size]}`;
}
