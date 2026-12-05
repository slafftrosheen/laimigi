<script lang="ts">
	import { asset } from '$app/paths';
	import { onMount } from 'svelte';
	import Icon from './Icon.svelte';
	import { nightCrossingText } from '#lib/i18n/night-crossing';
	import { crossingState, type CrossingShores } from '#lib/learning/night-crossing';
	import { questIds, type QuestId } from '#lib/learning/quests';
	import type { AgeBand, Locale } from '#lib/types';

	let {
		locale,
		contentLocale = locale,
		ageBand,
		cleared,
		sailed,
		onquest,
		onboard
	}: {
		locale: Locale;
		contentLocale?: Locale;
		ageBand: AgeBand;
		cleared: CrossingShores;
		sailed: readonly AgeBand[];
		onquest: (id: QuestId) => void;
		onboard: () => void;
	} = $props();
	const id = $props.id();
	let t = $derived(nightCrossingText[locale]);
	let narration = $derived(nightCrossingText[contentLocale]);
	let crossing = $derived(crossingState(cleared, sailed, ageBand));
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
</script>

<section class="ticket" data-night-crossing={crossing} aria-labelledby={id + '-title'}>
	<div class="illustration" aria-hidden="true">
		<img
			src={asset('world/night-ferry.webp')}
			width="1080"
			height="720"
			loading="lazy"
			decoding="async"
			alt=""
		/>
	</div>
	<div class="passage">
		<h2 id={id + '-title'} lang={contentLocale}>{narration.title}</h2>
		<p lang={contentLocale}>
			{crossing === 'locked'
				? narration.locked
				: crossing === 'ready'
					? narration.ready
					: narration.done}
		</p>

		{#if crossing === 'locked'}
			<ul class="shores" aria-label={t.shores}>
				{#each questIds as quest (quest)}
					<li>
						{#if cleared[quest]}
							<span class="restored" data-shore={quest}>
								<Icon name="check" size={17} />{quest === 'beacon' ? t.beaconDone : t.gardenDone}
							</span>
						{:else}
							<button
								type="button"
								data-shore={quest}
								disabled={!mounted}
								onclick={() => onquest(quest)}
							>
								<Icon name={quest === 'beacon' ? 'spark' : 'garden'} size={17} />
								{quest === 'beacon' ? t.beacon : t.garden}<Icon name="arrow" size={15} />
							</button>
						{/if}
					</li>
				{/each}
			</ul>
		{:else}
			<button type="button" class="board" data-board-ferry disabled={!mounted} onclick={onboard}>
				<Icon name="ferry" size={20} />{crossing === 'sailed' ? t.replay : t.sail}<Icon
					name="arrow"
					size={17}
				/>
			</button>
			{#if sailed.length}
				<div class="entries">
					<span>{t.log}</span>
					{#each sailed as band (band)}
						<b data-sailed-band={band}><Icon name="check" size={13} />{band.replace('-', '–')}</b>
					{/each}
				</div>
			{/if}
		{/if}
	</div>
</section>

<style>
	.ticket {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		isolation: isolate;
		position: relative;
		overflow: hidden;
		border-radius: 19px;
		background: #f4e9cd;
		border: 1px solid #bdb497;
		color: #183c40;
	}
	.illustration {
		position: absolute;
		inset: 0 0 0 51%;
		z-index: -1;
		overflow: hidden;
	}
	.illustration img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 70% 54%;
		display: block;
	}
	.illustration::before {
		content: '';
		position: absolute;
		inset: 0;
		box-shadow: inset 6px 0 14px #122e342b;
	}
	.passage {
		position: relative;
		padding: clamp(22px, 3.8vw, 46px);
		background: linear-gradient(115deg, #faf1db, #ede2c4);
		border-right: 2px dashed #b9ad8e;
		min-width: 0;
	}
	h2 {
		margin: 0;
		font: 600 clamp(1.8rem, 3vw, 3.1rem)/1.06 var(--font-display);
		letter-spacing: -0.043em;
		text-wrap: balance;
	}
	p {
		margin: 9px 0 15px;
		max-width: 44ch;
		font-size: clamp(0.9rem, 1.24vw, 1rem);
		line-height: 1.52;
		color: #3f5249;
	}
	.shores,
	.entries {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 6px 8px;
	}
	.shores {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	button,
	.restored {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 44px;
		padding: 6px 10px;
		border-radius: 9px;
		color: #214347;
		font: 700 0.82rem/1.25 var(--font-body);
	}
	button {
		background: #fff8e8;
		border: 1px solid #a49b78;
		cursor: pointer;
	}
	button:hover {
		background: #fffdfa;
	}
	button:focus-visible {
		outline: 3px solid #207c86;
		outline-offset: 3px;
	}
	button:disabled {
		cursor: default;
	}
	.restored {
		padding-inline: 3px;
		color: #3e684e;
	}
	.board {
		padding-inline: 15px;
		background: #1b484b;
		color: #fff8e4;
		border-color: #1b484b;
	}
	.board:hover {
		background: #295c5c;
	}
	.entries {
		margin-top: 13px;
		color: #3e554a;
		font-size: 0.76rem;
		font-weight: 600;
	}
	.entries b {
		display: inline-flex;
		align-items: center;
		gap: 3px;
		border: 1px solid #9caf93;
		color: #274e39;
		padding: 3px 6px;
		border-radius: 6px;
	}
	@media (max-width: 650px) {
		.ticket {
			grid-template-columns: 1fr;
		}
		.illustration {
			position: relative;
			inset: auto;
			height: clamp(95px, 30vw, 160px);
		}
		.illustration img {
			object-position: 70% 57%;
		}
		.passage {
			padding: 18px;
			border-right: 0;
			border-top: 2px dashed #b9ad8e;
		}
	}
</style>
