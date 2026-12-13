<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { buttonVariants, type ButtonSize, type ButtonVariant } from './buttonVariants';

	type Props = HTMLButtonAttributes & { variant?: ButtonVariant; size?: ButtonSize };

	let {
		variant = 'primary',
		size = 'md',
		type = 'button',
		class: className,
		children,
		...rest
	}: Props = $props();
</script>

<button {type} class={[buttonVariants(variant, size), className]} {...rest}>
	{@render children?.()}
</button>
