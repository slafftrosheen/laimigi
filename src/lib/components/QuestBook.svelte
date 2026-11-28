<script lang="ts">
	import { onMount } from 'svelte';
	import { bookLabels } from '#lib/i18n/quests';
	import { questIds, questRoute, quests, type QuestId } from '#lib/learning/quests';
	import type { Locale, WorldLocation } from '#lib/types';
	import Icon from './Icon.svelte';
	import StoryTrail from './StoryTrail.svelte';

	let {
		locale,
		selected,
		completed,
		finished,
		onselect,
		onstation,
		onfinale
	}: {
		locale: Locale;
		selected: QuestId;
		completed: readonly WorldLocation[];
		finished: Record<QuestId, boolean>;
		onselect: (quest: QuestId) => void;
		onstation: (station: WorldLocation) => void;
		onfinale: () => void;
	} = $props();
	const id = $props.id();
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});

	function moveTab(event: KeyboardEvent, from: QuestId) {
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		const current = questIds.indexOf(from);
		let next: QuestId;
		switch (event.key) {
			case 'ArrowRight':
				next = questIds[(current + 1) % questIds.length];
				break;
			case 'ArrowLeft':
				next = questIds[(current + questIds.length - 1) % questIds.length];
				break;
			case 'Home':
				next = questIds[0];
				break;
			case 'End':
				next = questIds[questIds.length - 1];
				break;
			default:
				return;
		}
		event.preventDefault();
		document.getElementById(id + '-tab-' + next)?.focus();
		if (next !== selected) onselect(next);
	}
</script>

<div class="quest-book">
	<div class="spine" role="tablist" aria-label={bookLabels[locale].title}>
		{#each questIds as quest (quest)}
			{@const count = questRoute(quest, completed).collected.length}
			<button
				type="button"
				role="tab"
				class:botanical={quest === 'moon-garden'}
				id={id + '-tab-' + quest}
				aria-label={bookLabels[locale][quest]}
				aria-controls={id + '-panel-' + quest}
				aria-selected={selected === quest}
				tabindex={selected === quest ? 0 : -1}
				disabled={!mounted}
				onclick={() => {
					if (quest !== selected) onselect(quest);
				}}
				onkeydown={(event) => moveTab(event, quest)}
			>
				<Icon name={quest === 'beacon' ? 'spark' : 'garden'} size={20} />
				<span>{bookLabels[locale][quest]}</span>
				{#if finished[quest] && count === quests[quest].stations.length}
					<small aria-hidden="true"><Icon name="check" size={14} stroke={2.5} /></small>
				{:else}
					<small aria-hidden="true">{count}/{quests[quest].stations.length}</small>
				{/if}
			</button>
		{/each}
	</div>
	{#each questIds as quest (quest)}
		<div
			role="tabpanel"
			id={id + '-panel-' + quest}
			aria-labelledby={id + '-tab-' + quest}
			hidden={selected !== quest}
		>
			{#if selected === quest}
				<StoryTrail
					{quest}
					{locale}
					{completed}
					finished={finished[quest]}
					{onstation}
					{onfinale}
				/>
			{/if}
		</div>
	{/each}
</div>

<style>
	.quest-book {
		padding-top: 3px;
	}
	.spine {
		display: flex;
		gap: 6px;
		flex-wrap: wrap;
		align-items: end;
		padding: 0 10px;
	}
	.spine button {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		border: 1px solid #527075;
		border-radius: 12px 12px 0 0;
		min-height: 44px;
		padding: 8px 13px;
		background: #162f38;
		color: #c4d4d2;
		font-size: 0.83rem;
		font-weight: 700;
	}
	.spine button[aria-selected='true'] {
		color: #ffe5b2;
		background: #314343;
		border-color: #a69572;
	}
	.spine button.botanical[aria-selected='true'] {
		background: #234a43;
		color: #d1f1db;
		border-color: #79a794;
	}
	.spine button:focus-visible {
		outline: 3px solid #f9ce85;
		outline-offset: 2px;
		z-index: 1;
	}
	.spine button:not([aria-selected='true']):hover {
		background: #24424a;
		color: #fff;
	}
	small {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 25px;
		min-height: 22px;
		color: inherit;
		border: 1px solid currentColor;
		border-radius: 8px;
		font-size: 0.67rem;
		font-variant-numeric: tabular-nums;
	}
	.quest-book :global(.story) {
		margin-block: 0;
	}
	@media (max-width: 530px) {
		.spine {
			padding: 0 5px;
			gap: 4px;
			flex-wrap: nowrap;
		}
		.spine button {
			flex: 1;
			min-width: 0;
			gap: 5px;
			padding: 5px 7px;
			font-size: 0.77rem;
		}
		.spine button > :global(svg) {
			width: 17px;
			flex: none;
		}
		small {
			min-width: 22px;
			font-size: 0.63rem;
		}
	}
</style>
