<script lang="ts">
	import Disclosure from '#lib/ui/Disclosure.svelte';
	import { niceTicks, showsLabel, tickLabel, type ChartPoint } from './chartScale';

	type Props = {
		points: ChartPoint[];
		formatValue: (value: number) => string;
		labelHeading: string;
		valueHeading: string;
		/** The point selected until you pick another; the latest when there's no point at this index. */
		initialIndex?: number;
	};

	let { points, formatValue, labelHeading, valueHeading, initialIndex }: Props = $props();

	const HEIGHT = 180;
	const MARGIN = { top: 8, right: 8, bottom: 24, left: 40 };
	const DOT_RADIUS = 4;
	const MIN_LABEL_SPACING = 48;

	let width = $state(0);
	let pickedIndex = $state<number>();

	const plotWidth = $derived(Math.max(0, width - MARGIN.left - MARGIN.right));
	const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
	const ticks = $derived(niceTicks(Math.max(...points.map((point) => point.value))));
	const top = $derived(ticks[ticks.length - 1]);
	const band = $derived(plotWidth / points.length);
	const linePoints = $derived(
		points.map((point, index) => `${bandCenter(index)},${y(point.value)}`).join(' ')
	);
	const maxLabels = $derived(Math.floor(plotWidth / MIN_LABEL_SPACING));
	const selectedIndex = $derived.by(() => {
		const index = pickedIndex ?? initialIndex ?? -1;
		return index >= 0 && index < points.length ? index : points.length - 1;
	});
	const selected = $derived(points[selectedIndex]);

	function y(value: number): number {
		return MARGIN.top + plotHeight - (value / top) * plotHeight;
	}

	function bandCenter(index: number): number {
		return MARGIN.left + band * (index + 0.5);
	}
</script>

{#if points.length === 0}
	<p class="text-sm text-base-content/70">No data yet.</p>
{:else}
	<div class="space-y-2">
		<p class="text-sm">
			<span class="font-semibold">{formatValue(selected.value)}</span>
			<span class="text-base-content/70">{selected.label}</span>
		</p>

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

					<line
						x1={bandCenter(selectedIndex)}
						x2={bandCenter(selectedIndex)}
						y1={MARGIN.top}
						y2={y(0)}
						class="stroke-base-content/30"
					/>
					<polyline
						points={linePoints}
						fill="none"
						stroke-width="2"
						stroke-linejoin="round"
						stroke-linecap="round"
						class="stroke-chart"
					/>

					{#each points as point, index (index)}
						<circle
							cx={bandCenter(index)}
							cy={y(point.value)}
							r={index === selectedIndex ? DOT_RADIUS + 1 : DOT_RADIUS}
							stroke-width="2"
							class="fill-chart stroke-base-100"
						/>
						{#if showsLabel(index, points.length, maxLabels)}
							<text
								x={bandCenter(index)}
								y={HEIGHT - 6}
								text-anchor="middle"
								class="fill-base-content/70"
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
							onclick={() => (pickedIndex = index)}
							onpointerenter={() => (pickedIndex = index)}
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
