<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { buttonClass, type ButtonSize, type ButtonVariant } from './buttonClass';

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

<button {type} class={[buttonClass(variant, size), className]} {...rest}>
	{@render children?.()}
</button>
