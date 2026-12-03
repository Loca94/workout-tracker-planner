<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import type { HTMLAnchorAttributes } from 'svelte/elements';
	import { buttonClass, type ButtonSize, type ButtonVariant } from './buttonClass';

	type Props = HTMLAnchorAttributes & {
		href: ResolvedPathname;
		variant?: ButtonVariant;
		size?: ButtonSize;
	};

	let {
		href,
		variant = 'primary',
		size = 'md',
		class: className,
		children,
		...rest
	}: Props = $props();
</script>

<!-- The href type only accepts paths returned by resolve(), which the lint rule can't see. -->
<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
<a {href} class={[buttonClass(variant, size), className]} {...rest}>
	{@render children?.()}
</a>
