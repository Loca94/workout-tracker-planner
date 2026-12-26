<script lang="ts">
	import { resolve } from '$app/paths';
	import { ALERT_LABELS } from '#lib/format/alertLabel.ts';
	import { ALERT_TYPES, type AlertType } from '#lib/model/alertType.ts';
	import { PREP_SEC_CHOICES, type Settings } from '#lib/model/settings.ts';
	import { getActiveSession } from '#lib/storage/activeSessionRepo.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import { getSettings, saveSettings } from '#lib/storage/settingsRepo.ts';
	import Switch from '#lib/ui/Switch.svelte';
	import Fieldset from '#lib/ui/Fieldset.svelte';
	import { applyTheme, savedTheme, type ThemeChoice } from '#lib/ui/theme.ts';
	import ToggleGroup from '#lib/ui/ToggleGroup.svelte';
	import { onMount } from 'svelte';
	import DataBackup from './DataBackup.svelte';
	import InstallApp from './InstallApp.svelte';
	import ThemePicker from './ThemePicker.svelte';
	import { withAlert } from './withAlert';

	let { initial }: { initial: Settings } = $props();

	const prepOptions = PREP_SEC_CHOICES.map((sec) => ({ value: String(sec), label: `${sec} s` }));

	// The page loads the settings once; this form is what changes them from then on.
	// svelte-ignore state_referenced_locally
	let settings = $state(initial);
	const inProgress = new LiveQuery(() => getActiveSession(Date.now()));
	let theme: ThemeChoice = $state('auto');

	onMount(() => {
		theme = savedTheme();
	});

	function change(next: Settings): void {
		settings = next;
		void saveSettings(next);
	}

	async function reloadSettings(): Promise<void> {
		settings = await getSettings();
	}

	function pickPrep(value: string): void {
		const prepSec = PREP_SEC_CHOICES.find((sec) => String(sec) === value);
		if (prepSec) change({ ...settings, prepSec });
	}

	function pickTheme(next: ThemeChoice): void {
		theme = next;
		applyTheme(next);
	}

	function isOn(type: AlertType): boolean {
		return !settings.disabledAlerts.includes(type);
	}
</script>

<div class="max-w-5xl">
	<Fieldset legend="Look">
		<ThemePicker bind:theme={() => theme, pickTheme} />
		<p class="text-sm">Auto follows your device: Pastel when it's light, Forest when it's dark.</p>
	</Fieldset>

	<div class="mt-10 gap-16 *:mb-10 *:break-inside-avoid lg:columns-2">
		<Fieldset legend="Timer">
			<ToggleGroup
				label="Get ready"
				options={prepOptions}
				disabled={inProgress.current !== undefined}
				bind:value={() => String(settings.prepSec), pickPrep}
			/>
			<p class="text-sm">How long you wait after Start before the first exercise.</p>
			{#if inProgress.current}
				{@const workout = inProgress.current.enriched.workout}
				<p class="text-sm">
					It can't change while a workout is unfinished.
					<a class="link" href={resolve('/workout/[id]', { id: workout.id })}
						>Resume or discard {workout.name}</a
					>
					first.
				</p>
			{/if}
		</Fieldset>

		<Fieldset legend="Alert sounds">
			<div class="divide-y divide-base-content/10">
				{#each ALERT_TYPES as type (type)}
					<div class="py-1">
						<Switch
							label={ALERT_LABELS[type]}
							bind:checked={() => isOn(type), (on) => change(withAlert(settings, type, on))}
						/>
					</div>
				{/each}
			</div>
		</Fieldset>

		<InstallApp />

		<DataBackup unfinished={inProgress.current?.enriched.workout} onimported={reloadSettings} />
	</div>
</div>
