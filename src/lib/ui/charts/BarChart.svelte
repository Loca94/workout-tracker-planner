<script lang="ts">
	import Disclosure from '#lib/ui/Disclosure.svelte';
	import { niceTicks, showsLabel, tickLabel, type ChartPoint } from './chartScale';

	type Props = {
		points: ChartPoint[];
		formatValue: (value: number) => string;
		labelHeading: string;
		valueHeading: string;
		/** The bar that stands out; the latest until you pick one. */
		selectedIndex?: number;
	};

	let {
		points,
		formatValue,
		labelHeading,
		valueHeading,
		selectedIndex = $bindable(points.length - 1)
	}: Props = $props();

	const HEIGHT = 200;
	const MARGIN = { top: 24, right: 8, bottom: 24, left: 40 };
	const MAX_BAR_WIDTH = 32;
	const CORNER = 4;
	const MIN_LABEL_SPACING = 48;

	let width = $state(0);
	let hoveredIndex = $state<number>();

	const plotWidth = $derived(Math.max(0, width - MARGIN.left - MARGIN.right));
	const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
	const ticks = $derived(niceTicks(Math.max(...points.map((point) => point.value))));
	const top = $derived(ticks[ticks.length - 1]);
	const band = $derived(plotWidth / points.length);
	const barWidth = $derived(Math.min(MAX_BAR_WIDTH, band * 0.65));
	const maxLabels = $derived(Math.floor(plotWidth / MIN_LABEL_SPACING));

	function y(value: number): number {
		return MARGIN.top + plotHeight - (value / top) * plotHeight;
	}

	function bandCenter(index: number): number {
		return MARGIN.left + band * (index + 0.5);
	}

	// Rounded at the top, square on the baseline.
	function barPath(index: number, value: number): string {
		const left = bandCenter(index) - barWidth / 2;
		const right = left + barWidth;
		const bottom = y(0);
		const barTop = y(value);
		const radius = Math.min(CORNER, barWidth / 2, bottom - barTop);

		return [
			`M ${left} ${bottom}`,
			`V ${barTop + radius}`,
			`Q ${left} ${barTop} ${left + radius} ${barTop}`,
			`H ${right - radius}`,
			`Q ${right} ${barTop} ${right} ${barTop + radius}`,
			`V ${bottom}`,
			'Z'
		].join(' ');
	}
</script>

{#if points.length === 0}
	<p class="text-sm text-base-content/70">No data yet.</p>
{:else}
	<div class="space-y-2">
		<div class="relative" bind:clientWidth={width}>
			{#if width > 0}
				<svg {width} height={HEIGHT} class="overflow-visible text-xs" aria-hidden="true">
					{#each ticks as tick (tick)}
						<line
							x1={MARGIN.left}
							x2={width - MARGIN.right}
							y1={y(tick)}
							y2={y(tick)}
							class="stroke-base-content/15"
						/>
						<text
							x={MARGIN.left - 6}
							y={y(tick)}
							text-anchor="end"
							dominant-baseline="middle"
							class="fill-base-content/70 tabular-nums"
						>
							{tickLabel(tick, top)}
						</text>
					{/each}

					<rect
						x={bandCenter(selectedIndex) - band / 2}
						y={MARGIN.top}
						width={band}
						height={plotHeight}
						rx="8"
						class="fill-base-content/5"
					/>

					{#each points as point, index (index)}
						{#if point.value > 0}
							<path
								d={barPath(index, point.value)}
								class={[
									'transition-colors',
									index === selectedIndex || index === hoveredIndex ? 'fill-chart' : 'fill-chart/45'
								]}
							/>
						{/if}
						{#if index === hoveredIndex}
							<text
								x={bandCenter(index)}
								y={y(point.value) - 8}
								text-anchor="middle"
								class="fill-base-content stroke-base-100 font-semibold [paint-order:stroke]"
								stroke-width="4"
							>
								{formatValue(point.value)}
							</text>
						{/if}
						{#if showsLabel(index, points.length, maxLabels)}
							<text
								x={bandCenter(index)}
								y={HEIGHT - 6}
								text-anchor="middle"
								class={index === selectedIndex
									? 'fill-base-content font-semibold'
									: 'fill-base-content/70'}
							>
								{point.label}
							</text>
						{/if}
					{/each}
				</svg>

				<div
					class="absolute flex"
					style:left="{MARGIN.left}px"
					style:top="{MARGIN.top}px"
					style:width="{plotWidth}px"
					style:height="{plotHeight}px"
				>
					{#each points as point, index (index)}
						<button
							type="button"
							class="flex-1 cursor-pointer"
							aria-label="{point.label}: {formatValue(point.value)}"
							aria-pressed={index === selectedIndex}
							onclick={() => (selectedIndex = index)}
							onpointerenter={() => (hoveredIndex = index)}
							onpointerleave={() => (hoveredIndex = undefined)}
						></button>
					{/each}
				</div>
			{/if}
		</div>

		<Disclosure label="Show data">
			<table class="table table-sm">
				<thead>
					<tr><th>{labelHeading}</th><th class="text-right">{valueHeading}</th></tr>
				</thead>
				<tbody>
					{#each points as point, index (index)}
						<tr>
							<td>{point.label}</td>
							<td class="text-right tabular-nums">{formatValue(point.value)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</Disclosure>
	</div>
{/if}
