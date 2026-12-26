<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';
	import Alert from './Alert.svelte';
	import Button from './Button.svelte';

	/**
	 * A form beside a live picture of what it edits. On a phone the picture has no column of its own:
	 * its parts take their place among the bar and the fields with `max-lg:order-*`.
	 */
	type Props = {
		title: string;
		problemsTitle: string;
		problems: string[];
		saving: boolean;
		onsubmit: (event: SubmitEvent) => void;
		oncancel: () => void;
		panelClass: ClassValue;
		panel: Snippet;
		children: Snippet;
	};

	let {
		title,
		problemsTitle,
		problems,
		saving,
		onsubmit,
		oncancel,
		panelClass,
		panel,
		children
	}: Props = $props();
</script>

<main>
	<form
		{onsubmit}
		class="flex flex-col lg:grid lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)] lg:items-start"
	>
		<div class="contents lg:col-start-2 lg:row-start-1 lg:block">
			<div class="sticky top-0 z-20 bg-base-100 px-2 lg:px-12">
				<div class="flex h-16 items-center gap-2 lg:h-24">
					<Button variant="ghost" class="px-4 lg:order-1" onclick={oncancel}>Cancel</Button>
					<h1 class="min-w-0 flex-1 truncate text-center font-bold lg:text-left lg:text-2xl">
						{title}
					</h1>
					<Button type="submit" class="lg:order-2" disabled={saving}>Save</Button>
				</div>

				{#if problems.length > 0}
					<div class="pb-3">
						<Alert>
							<p class="font-semibold">{problemsTitle}</p>
							<ul class="list-disc pl-5">
								{#each problems as problem, index (index)}
									<li>{problem}</li>
								{/each}
							</ul>
						</Alert>
					</div>
				{/if}
			</div>

			<div class="flex flex-col gap-10 px-5 py-6 max-lg:order-3 lg:px-12 lg:pt-4 lg:pb-16">
				{@render children()}
			</div>
		</div>

		<div
			class={[
				'lg:sticky lg:top-0 lg:col-start-1 lg:row-start-1 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto lg:p-8',
				panelClass
			]}
		>
			{@render panel()}
		</div>
	</form>
</main>
