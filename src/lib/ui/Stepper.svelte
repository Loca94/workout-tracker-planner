<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import Button from './Button.svelte';

	type Props = { value: number; label: string; min?: number; max?: number; step?: number };

	let { value = $bindable(), label, min = 0, max = Infinity, step = 1 }: Props = $props();

	const labelId = $props.id();

	const FIRST_DELAY_MS = 400;
	const SLOW_INTERVAL_MS = 150;
	const FAST_INTERVAL_MS = 60;
	const SPEED_UP_AFTER_MS = 1_500;

	/** Returns whether the value can still move the same way. */
	function change(by: number): boolean {
		value = Math.min(Math.max(value + by, min), max);
		return by < 0 ? value > min : value < max;
	}

	function repeatDelay(repeats: number, heldMs: number): number {
		if (repeats === 0) return FIRST_DELAY_MS;
		if (heldMs < SPEED_UP_AFTER_MS) return SLOW_INTERVAL_MS;
		return FAST_INTERVAL_MS;
	}

	/**
	 * Pressing the button changes the value at once; holding it keeps changing it, faster over time,
	 * until release, the pointer leaving, or the limit. The keyboard goes through `onclick`.
	 */
	function holdToRepeat(sign: 1 | -1): Attachment<HTMLButtonElement> {
		return (button) => {
			let timer: ReturnType<typeof setTimeout> | undefined;
			let pressedAt = 0;
			let repeats = 0;
			// The click that follows a pointer press was already counted on pointerdown.
			let skipNextClick = false;

			function scheduleNext(): void {
				const heldMs = performance.now() - pressedAt;
				timer = setTimeout(
					() => {
						repeats++;
						if (change(sign * step)) scheduleNext();
						else endAtLimit();
					},
					repeatDelay(repeats, heldMs)
				);
			}

			function stop(): void {
				clearTimeout(timer);
				timer = undefined;
			}

			// At the limit the button turns disabled, and a disabled button gets no click.
			function endAtLimit(): void {
				stop();
				skipNextClick = false;
			}

			function onPointerDown(event: PointerEvent): void {
				if (event.button !== 0) return;
				// Touch captures the pointer to the button, which would hide a finger sliding off it.
				if (button.hasPointerCapture(event.pointerId))
					button.releasePointerCapture(event.pointerId);
				skipNextClick = true;
				pressedAt = performance.now();
				repeats = 0;
				if (change(sign * step)) scheduleNext();
				else endAtLimit();
			}

			// Touch also fires pointerleave after pointerup, before the click: only a pointer that
			// leaves while still pressed loses its click.
			function onPointerLeave(event: PointerEvent): void {
				stop();
				if (event.buttons !== 0) skipNextClick = false;
			}

			function onPointerCancel(): void {
				stop();
				skipNextClick = false;
			}

			function onClick(): void {
				if (!skipNextClick) {
					change(sign * step);
					return;
				}
				skipNextClick = false;
			}

			// A long press would otherwise open the context menu on touch screens.
			function onContextMenu(event: Event): void {
				event.preventDefault();
			}

			button.addEventListener('pointerdown', onPointerDown);
			button.addEventListener('pointerup', stop);
			button.addEventListener('pointercancel', onPointerCancel);
			button.addEventListener('pointerleave', onPointerLeave);
			button.addEventListener('click', onClick);
			button.addEventListener('contextmenu', onContextMenu);

			return () => {
				stop();
				button.removeEventListener('pointerdown', onPointerDown);
				button.removeEventListener('pointerup', stop);
				button.removeEventListener('pointercancel', onPointerCancel);
				button.removeEventListener('pointerleave', onPointerLeave);
				button.removeEventListener('click', onClick);
				button.removeEventListener('contextmenu', onContextMenu);
			};
		};
	}

	// No long-press callout, text selection or double-tap zoom while a button is held.
	const holdClass = 'touch-manipulation select-none [-webkit-touch-callout:none]';
</script>

<div role="group" aria-labelledby={labelId} class="flex flex-col gap-1">
	<span id={labelId} class="text-sm font-medium text-muted">{label}</span>
	<div class="flex items-center gap-3">
		<Button
			variant="secondary"
			class={holdClass}
			aria-label="Decrease {label}"
			disabled={value <= min}
			{@attach holdToRepeat(-1)}>−</Button
		>
		<output class="min-w-12 text-center text-2xl font-bold tabular-nums" aria-live="polite">
			{value}
		</output>
		<Button
			variant="secondary"
			class={holdClass}
			aria-label="Increase {label}"
			disabled={value >= max}
			{@attach holdToRepeat(1)}>+</Button
		>
	</div>
</div>
