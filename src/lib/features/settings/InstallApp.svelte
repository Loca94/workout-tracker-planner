<script lang="ts">
	import { appInstall } from '#lib/features/appInstall/appInstall.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Fieldset from '#lib/ui/Fieldset.svelte';
</script>

<Fieldset legend="App">
	{#if appInstall.option === 'installed'}
		<p class="text-sm">Installed on this device.</p>
	{:else if appInstall.option === 'button'}
		<div>
			<Button onclick={() => void appInstall.install()}>Install app</Button>
		</div>
		<p class="text-sm">It opens in its own window and works offline.</p>
	{:else if appInstall.option === 'appleShareMenu'}
		<p class="text-sm">To install it, tap Share, then Add to Home Screen.</p>
	{:else}
		<p class="text-sm">
			To install it, use your browser’s menu. In Safari on a Mac, open File and pick Add to Dock.
		</p>
	{/if}
</Fieldset>
