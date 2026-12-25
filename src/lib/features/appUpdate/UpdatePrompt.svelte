<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import { appUpdate } from './appUpdate.svelte';
</script>

{#if appUpdate.showPrompt}
	<div
		class="toast toast-center z-20 mb-[calc(--spacing(20)+env(safe-area-inset-bottom))] md:toast-end md:mb-0"
	>
		<div role="status" class="alert flex-wrap justify-center bg-card">
			<span>New version available</span>
			<div class="flex gap-2">
				<Button variant="secondary" size="compact" onclick={() => appUpdate.later()}>Later</Button>
				<Button size="compact" onclick={() => void appUpdate.reload()}>Reload</Button>
			</div>
		</div>
	</div>
{/if}
