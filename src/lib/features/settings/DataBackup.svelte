<script lang="ts">
	import { Download, Upload } from '@lucide/svelte';
	import { backupSummary } from '#lib/format/backupSummary.ts';
	import type { Backup } from '#lib/model/backup.ts';
	import { parseBackup } from '#lib/model/backup.ts';
	import { exportBackup, importBackup, type ImportMode } from '#lib/storage/backupRepo.ts';
	import Alert from '#lib/ui/Alert.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { buttonVariants } from '#lib/ui/buttonVariants.ts';
	import Dialog from '#lib/ui/Dialog.svelte';
	import Fieldset from '#lib/ui/Fieldset.svelte';
	import { backupFileName, downloadText } from './backupFile';

	type Props = { unfinished?: { id: string; name: string }; onimported: () => void };

	let { unfinished, onimported }: Props = $props();

	// Raw: IndexedDB can't store a reactive proxy.
	let picked: Backup | undefined = $state.raw();
	let choosing = $state(false);
	let confirmingReplace = $state(false);
	let problems: string[] = $state([]);
	let imported = $state('');

	async function exportData(): Promise<void> {
		const backup = await exportBackup(Date.now());
		downloadText(JSON.stringify(backup, null, 2), backupFileName(new Date()));
	}

	async function pickFile(event: Event & { currentTarget: HTMLInputElement }): Promise<void> {
		const input = event.currentTarget;
		const file = input.files?.[0];
		input.value = '';
		imported = '';
		problems = [];

		if (!file) return;

		const parsed = parseBackup(await file.text());

		if (!parsed.ok) {
			problems = [parsed.problem];
			return;
		}

		picked = parsed.backup;
		choosing = true;
	}

	async function run(mode: ImportMode): Promise<void> {
		if (!picked) return;

		const result = await importBackup(picked, mode);
		choosing = false;
		confirmingReplace = false;

		if (!result.ok) {
			problems = result.problems;
			return;
		}

		imported = `Imported ${backupSummary(picked)}.`;
		onimported();
	}
</script>

<Fieldset legend="Your data">
	<p class="text-sm">
		A backup is one file with your exercises, workouts, sessions and settings. It is the only copy
		outside this browser.
	</p>
	<div class="flex flex-wrap gap-2">
		<Button variant="secondary" onclick={exportData}>
			<Download aria-hidden="true" class="-ml-1 size-5" /> Export backup
		</Button>
		<label
			class={[
				buttonVariants('secondary', 'md'),
				unfinished && 'btn-disabled',
				'has-focus-visible:outline-2 has-focus-visible:outline-offset-2'
			]}
		>
			<Upload aria-hidden="true" class="-ml-1 size-5" /> Import a backup
			<input
				type="file"
				accept=".json,application/json"
				class="sr-only"
				disabled={unfinished !== undefined}
				onchange={pickFile}
			/>
		</label>
	</div>
	{#if unfinished}
		<p class="text-sm">
			Importing is off while a workout is unfinished: resume or discard it first.
		</p>
	{/if}

	{#if problems.length > 0}
		<Alert>
			{#each problems as problem (problem)}
				<p>{problem}</p>
			{/each}
		</Alert>
	{/if}
	{#if imported}
		<p role="status" class="text-sm">{imported}</p>
	{/if}
</Fieldset>

<Dialog bind:open={choosing} title="Import this backup?">
	{#if picked}
		<p>The file has {backupSummary(picked)}.</p>
		<p class="mt-2">
			<strong>Merge</strong> adds them to what you have; where an item exists in both, the file's
			copy wins. <strong>Replace</strong> removes what you have first.
		</p>
	{/if}
	{#snippet actions()}
		<Button variant="secondary" onclick={() => (choosing = false)}>Cancel</Button>
		<Button
			variant="danger"
			onclick={() => {
				choosing = false;
				confirmingReplace = true;
			}}>Replace</Button
		>
		<Button onclick={() => run('merge')}>Merge</Button>
	{/snippet}
</Dialog>

<Dialog bind:open={confirmingReplace} title="Replace everything?">
	Your exercises, workouts and sessions here are deleted for good, and the file's take their place.
	{#snippet actions()}
		<Button variant="secondary" onclick={() => (confirmingReplace = false)}>Cancel</Button>
		<Button variant="danger" onclick={() => run('replace')}>Replace everything</Button>
	{/snippet}
</Dialog>
