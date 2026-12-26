<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import { appUpdate } from './appUpdate.svelte';
</script>

{#if appUpdate.showPrompt}
	<div
		class="toast toast-center z-20 mb-[calc(--spacing(20)+env(safe-area-inset-bottom))] md:toast-end md:mb-0"
	>
		<div
			role="status"
			class="flex items-center gap-4 rounded-box bg-base-content py-2 pr-2 pl-5 text-base-100 shadow-lg"
		>
			<span class="font-medium whitespace-normal">New version available</span>
			<div class="flex items-center">
				<button type="button" class="btn min-h-11 btn-ghost" onclick={() => appUpdate.later()}
					>Later</button
				>
				<Button size="compact" onclick={() => void appUpdate.reload()}>Reload</Button>
			</div>
		</div>
	</div>
{/if}
