<script lang="ts">
	import { asset } from '$app/paths';
	import { atlasText } from '#lib/i18n/atlas';
	import { formatMessage } from '#lib/i18n/index';
	import { nightCrossingText } from '#lib/i18n/night-crossing';
	import { bookLabels } from '#lib/i18n/quests';
	import { riverText } from '#lib/i18n/river-expedition';
	import { archiveText } from '#lib/i18n/river-archive';
	import { signalText } from '#lib/i18n/signal-workshop';
	import { quests } from '#lib/learning/quests';
	import {
		riverChapters,
		type RiverChapter,
		type RiverProgress
	} from '#lib/learning/river-expedition';
	import type { AgeBand, Locale } from '#lib/types';
	import Icon from './Icon.svelte';

	let {
		locale,
		band,
		progress,
		nextPlace,
		mounted,
		onvisit
	}: {
		locale: Locale;
		band: AgeBand;
		progress: RiverProgress;
		nextPlace: string;
		mounted: boolean;
		onvisit: (chapter: RiverChapter) => void;
	} = $props();

	const heading = $props.id();
	const icons: Record<RiverChapter, string> = {
		beacon: 'spark',
		'moon-garden': 'garden',
		ferry: 'ferry',
		signal: 'signal',
		archive: 'cartography'
	};
	let t = $derived(riverText[locale]);
	let names = $derived({
		beacon: atlasText[locale].beacon,
		'moon-garden': bookLabels[locale]['moon-garden'],
		ferry: nightCrossingText[locale].site,
		signal: signalText[locale].title,
		archive: archiveText[locale].title
	});
	let hasStarted = $derived(
		progress.completed > 0 || progress.parts.beacon + progress.parts['moon-garden'] > 0
	);
</script>

<section class="expedition-log" aria-labelledby={heading} data-river-expedition>
	<header>
		<div>
			<h2 id={heading}>{t.title}</h2>
			<p>
				{formatMessage(t.age, { band: band.replace('-', '–') })} ·
				{formatMessage(t.count, { count: progress.completed, total: riverChapters.length })}
			</p>
		</div>
		{#if progress.next === null}
			<img src={asset('world/cartographer.webp')} width="240" height="240" alt="" />
		{:else}
			<Icon name="compass" size={29} />
		{/if}
	</header>

	<ol>
		{#each riverChapters as chapter (chapter)}
			{@const state = progress.status[chapter]}
			<li
				data-river-chapter={chapter}
				data-status={state}
				class:current={chapter === progress.next}
			>
				<span class="marker" aria-hidden="true">
					<Icon
						name={state === 'complete' ? 'check' : state === 'locked' ? 'lock' : icons[chapter]}
						size={20}
					/>
				</span>
				<div>
					<strong>{names[chapter]}</strong>
					<span>
						{#if (chapter === 'beacon' || chapter === 'moon-garden') && state === 'gathering'}
							{formatMessage(t.parts, {
								count: progress.parts[chapter],
								total: quests[chapter].stations.length
							})}
						{:else}
							{state === 'complete' ? t.complete : state === 'ready' ? t.ready : t.locked}
						{/if}
					</span>
				</div>
			</li>
		{/each}
	</ol>

	<footer>
		<p aria-live="polite">
			{progress.next ? formatMessage(t.next, { place: nextPlace }) : t.finished}
		</p>
		<button
			type="button"
			data-river-next={progress.next ?? 'replay'}
			disabled={!mounted}
			onclick={() => onvisit(progress.next ?? 'archive')}
		>
			{progress.next === null ? archiveText[locale].replay : hasStarted ? t.resume : t.begin}
			<Icon name="arrow" size={18} />
		</button>
	</footer>
</section>

<style>
	.expedition-log {
		background: var(--play-cream);
		color: var(--play-ink);
		border: 1px solid #e8dbc1;
		border-radius: 24px;
		padding: clamp(14px, 3vw, 29px);
		font-family: var(--font-play-body);
	}
	header,
	footer {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 10px 20px;
	}
	header img {
		width: 53px;
		height: 53px;
		border-radius: 24%;
	}
	h2 {
		font: 800 clamp(1.45rem, 3.2vw, 2.45rem)/1.1 var(--font-play-display);
		letter-spacing: -0.02em;
		margin: 0;
	}
	p {
		margin: 4px 0 0;
		line-height: 1.4;
		font-size: 0.9rem;
	}
	header p {
		color: var(--play-muted);
	}
	ol {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 8px;
		padding: 0;
		margin: 15px 0;
		list-style: none;
	}
	li {
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 8px;
		border: 1px solid #d7cebe;
		border-radius: 13px;
		background: #fffdf6;
		padding: 8px;
	}
	li.current {
		background: #e8f1f8;
		border-color: #9eb9ce;
	}
	li[data-status='complete'] {
		background: #e5f2e7;
		border-color: #aac6b2;
	}
	.marker {
		flex: 0 0 32px;
		height: 32px;
		border-radius: 9px;
		background: #f0e7d7;
		display: grid;
		place-items: center;
	}
	.current .marker {
		background: #b8d5eb;
	}
	[data-status='complete'] .marker {
		background: var(--play-mint);
	}
	li strong,
	li div span {
		display: block;
		overflow-wrap: anywhere;
		font-size: 0.85rem;
		line-height: 1.25;
	}
	li strong {
		font-family: var(--font-play-display);
		font-weight: 800;
	}
	li div span {
		color: var(--play-muted);
		margin-top: 3px;
		font-size: 0.75rem;
	}
	button {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 6px 12px;
		border: 1px solid var(--play-ink);
		border-radius: 999px;
		background: var(--play-ink);
		color: white;
		font: inherit;
		font-size: 0.85rem;
		text-align: start;
	}
	button:hover {
		background: #34445f;
	}
	button:focus-visible {
		outline: 3px solid var(--play-ink);
		outline-offset: 3px;
	}
	@media (max-width: 820px) {
		ol {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (max-width: 450px) {
		ol {
			grid-template-columns: minmax(0, 1fr);
		}
		footer {
			align-items: flex-start;
			flex-direction: column;
		}
		li {
			gap: 5px;
			padding: 6px;
		}
		.marker {
			flex-basis: 27px;
			height: 27px;
		}
	}
</style>
