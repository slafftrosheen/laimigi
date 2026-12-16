<script lang="ts">
	import { asset } from '$app/paths';
	import { tick } from 'svelte';
	import { skyText } from '#lib/i18n/sky';
	import { pondText } from '#lib/i18n/pond';
	import {
		skyGames,
		rounds,
		skyMarks,
		skyProgress,
		medals,
		type SkyGame,
		type SkyRound
	} from '#lib/learning/sky';
	import { openJournalMarks, type StampStorage } from '#lib/learning/journal-marks';
	import type { AgeBand, Locale, ChildProfile } from '#lib/types';
	import TrailGuide from './TrailGuide.svelte';
	import Emblem from './Emblem.svelte';
	import SkyBoard from './SkyBoard.svelte';
	let {
		locale,
		contentLocale,
		band,
		avatar,
		heroId,
		mounted,
		storage,
		stations,
		flight,
		lanterns,
		play
	}: {
		locale: Locale;
		contentLocale: Locale;
		band: AgeBand;
		avatar?: ChildProfile['avatar'];
		heroId?: string;
		mounted: boolean;
		storage?: StampStorage | null;
		stations: number;
		flight: boolean;
		lanterns: boolean;
		play: (cue: 'launch' | 'stamp' | 'bloom') => void;
	} = $props();
	let ui = $derived(skyText(locale)),
		copy = $derived(skyText(contentLocale)),
		pond = $derived(pondText(locale));
	let log = $derived(openJournalMarks('sky-harbour', skyMarks, heroId, storage));
	let done = $derived(skyProgress(band, (k) => $log.includes(k)));
	let awards = $derived(medals(flight, lanterns, done.lift.length, done.gears.length, stations));
	let game = $state<SkyGame | null>(null),
		round = $state<SkyRound>(0),
		success = $state(false),
		tried = $state(false);
	let selection = $state(-1),
		repeat = $state(0);
	let award = $derived(awards[selection]);
	const id = $props.id();
	let section: HTMLElement,
		heading = $state<HTMLHeadingElement>();
	function resume(key: SkyGame) {
		return rounds.find((r) => !done[key].includes(r)) ?? 0;
	}
	async function open(key: SkyGame | null, r: SkyRound = 0) {
		const previous = game;
		game = key;
		round = r;
		tried = success = false;
		await tick();
		if (key) heading?.focus();
		else section.querySelector<HTMLButtonElement>('[data-open="' + previous + '"]')?.focus();
	}
	function answer(won: boolean) {
		tried = true;
		success = won;
		if (game && won) {
			log.mark(`${band}/${game}/${round}`);
			play('stamp');
			selection = awards.findIndex((a) => a.id === game);
		}
	}
	function select(i: number) {
		selection = i;
		repeat++;
		if (awards[i].count === awards[i].target) play('bloom');
	}
</script>

<section id="sky-harbour" aria-labelledby={id} bind:this={section}>
	{#if !game}
		<div class="cover">
			<img src={asset('world/sky-harbour.webp')} alt="" width="1200" height="800" loading="lazy" />
			<div class="copy">
				<h2 {id}>{ui.title}</h2>
				<p lang={contentLocale}>{copy.intro}</p>
				<div class="buttons">
					{#each skyGames as key (key)}
						<button
							type="button"
							disabled={!mounted}
							data-open={key}
							onclick={() => open(key, resume(key))}
						>
							{ui[key]} <span>{done[key].length === 3 ? '★' : done[key].length + '/3'}</span>
						</button>
					{/each}
				</div>
			</div>
		</div>
	{:else}
		{@const active = game}
		<div class="top">
			<h2 {id} tabindex="-1" bind:this={heading}>{ui[game]} · {round + 1}/3</h2>
			<div class="buttons">
				{#each rounds as r (r)}
					<button
						type="button"
						aria-pressed={round === r}
						disabled={round === r}
						onclick={() => open(active, r)}
					>
						{r + 1}{done[game].includes(r) ? ' ✓' : ''}
					</button>
				{/each}
				<button type="button" onclick={() => open(null)}>
					{pond.close} <span aria-hidden="true">×</span>
				</button>
			</div>
		</div>
		{#key active + round}
			<div class="inside">
				<TrailGuide
					{avatar}
					{locale}
					{contentLocale}
					topic={active}
					scene={asset('world/sky-harbour.webp')}
					{success}
					thinking={tried && !success}
				/>
				<div class="play">
					<SkyBoard
						game={active}
						{round}
						{locale}
						language={contentLocale}
						{avatar}
						{band}
						onresult={answer}
						play={() => play('launch')}
					/>
					{#if success}
						<div class="next">
							{#if done[active].length === 3}<strong role="status">★ {pond.medal}</strong>{/if}
							<button
								type="button"
								onclick={() =>
									open(
										active,
										done[active].length === 3 ? (rounds[round + 1] ?? 0) : resume(active)
									)}
							>
								{done[active].length === 3 ? pond.again : pond.next}
								<span aria-hidden="true">→</span>
							</button>
						</div>
					{/if}
				</div>
			</div>
		{/key}
	{/if}
	<div class="cabinet">
		<div class="titles">
			<h3>{ui.medals} · {awards.filter((a) => a.count === a.target).length}/6</h3>
			<p aria-live="polite">
				{#if award}
					<strong>
						{award.id === 'flight' || award.id === 'lanterns' ? pond[award.id] : ui[award.id]} ·
					</strong>
					{#if award.count === award.target}{ui.earned} ★
					{:else}<span lang={contentLocale}>
							{award.id === 'oak'
								? copy.oakGoal
								: award.id === 'cup'
									? copy.cupGoal
									: copy.gameGoal}
						</span>{/if}
				{:else}{ui.medalHelp}{/if}
			</p>
		</div>
		<div class="shelf">
			{#each awards as a, i (a.id)}
				{@const earned = a.count === a.target}
				<button
					type="button"
					data-medal={a.id}
					class:earned
					aria-pressed={selection === i}
					onclick={() => select(i)}
					aria-label={(a.id === 'flight' || a.id === 'lanterns' ? pond[a.id] : ui[a.id]) +
						' · ' +
						(earned ? ui.earned : a.count + '/' + a.target)}
				>
					<span
						style:background-image={'url("' + asset('world/sky-medals.webp') + '")'}
						style:background-position={(i % 3) * 50 + '% ' + (i < 3 ? 0 : 100) + '%'}
					></span>
					{earned ? '★' : a.count + '/' + a.target}
				</button>
			{/each}
		</div>
		{#if award && award.count === award.target}
			<button class="celebrate" type="button" onclick={() => select(selection)}>
				{#key repeat}<Emblem {avatar} size={58} happy />{/key}{ui.celebrate}
			</button>
		{/if}
	</div>
</section>

<style>
	section {
		border-radius: 26px;
		overflow: hidden;
		background: #10304a;
		color: #fff4d6;
		container: harbour / inline-size;
		scroll-margin-top: 12px;
		box-shadow: 0 6px 0 #09243924;
	}
	.cover {
		position: relative;
		isolation: isolate;
		display: grid;
		align-items: center;
		min-height: 320px;
	}
	.cover img,
	.cover:before {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		z-index: -2;
	}
	.cover:before {
		content: '';
		background: linear-gradient(90deg, #081f3afd, #0a2b47cb 34%, transparent 77%);
		z-index: -1;
	}
	.copy {
		width: min(56%, 520px);
		padding: clamp(20px, 4cqw, 48px);
	}
	p,
	h2,
	h3 {
		margin: 0;
		color: inherit;
	}
	h2,
	h3,
	button {
		font-family: var(--font-display);
		font-weight: 850;
	}
	h2 {
		font-size: clamp(1.6rem, 4cqw, 3rem);
		line-height: 1.04;
		letter-spacing: -0.03em;
	}
	p {
		line-height: 1.5;
		margin: 12px 0 18px;
		max-width: 38ch;
	}
	.buttons,
	.top,
	.next,
	.cabinet,
	.celebrate {
		display: flex;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
	}
	button {
		color: #10273d;
		background: #ffcf61;
		box-shadow: 0 4px #b15d25;
		padding: 10px 16px;
		border: 0;
		border-radius: 22px;
		min-height: 44px;
		font-size: 0.96rem;
		line-height: 1.3;
	}
	button:focus-visible {
		outline: 3px solid #fff;
		outline-offset: 3px;
	}
	button:active:enabled {
		translate: 0 2px;
	}
	.buttons span {
		font-size: 0.85em;
		margin-left: 4px;
	}
	.buttons button:nth-child(2):not([aria-pressed]),
	.top button:not(:disabled) {
		background: #abeedc;
		box-shadow: 0 4px #2b827b;
	}
	.top,
	.cabinet {
		padding: 20px clamp(14px, 3cqw, 32px);
		justify-content: space-between;
	}
	.top h2 {
		font-size: clamp(1.4rem, 3cqw, 2rem);
	}
	.top button {
		min-width: 44px;
		padding: 8px 11px;
	}
	.top .buttons {
		gap: 7px;
	}
	.inside {
		display: grid;
		grid-template-columns: minmax(210px, 1fr) minmax(0, 2fr);
		background: #fff6da;
		align-items: center;
		padding: clamp(12px, 3cqw, 32px);
		gap: 20px;
	}
	.inside :global(.trail-guide) {
		border-radius: 20px;
		box-shadow: 0 4px #d4ae6f;
	}
	.top button:disabled {
		opacity: 1;
	}
	.next {
		justify-content: center;
		color: #164752;
		margin: 12px auto 4px;
	}
	.next button:focus-visible {
		outline-color: #154453;
	}
	.cabinet {
		border-top: 2px solid #ffdc8d61;
		background: linear-gradient(115deg, #113e52, #122341);
	}
	.titles {
		flex: 1 1 190px;
	}
	.titles p {
		margin: 4px 0;
		font-size: 0.89rem;
	}
	h3 {
		font-size: 1.2rem;
		color: #ffe09b;
	}
	.shelf {
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		gap: 6px;
		max-width: 100%;
		width: min(100%, 500px);
	}
	.shelf button {
		min-width: 0;
		padding: 2px 0 6px;
		color: #ebf9fc;
		background: #071e334a;
		box-shadow: none;
		font-size: 0.78rem;
		border-radius: 13px;
		border: 2px solid transparent;
	}
	.shelf span {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		background-size: 300% 200%;
		filter: grayscale(0.85);
		opacity: 0.74;
	}
	.shelf .earned {
		background: #ffbe401c;
		color: #ffd165;
	}
	.shelf .earned span {
		filter: drop-shadow(0 3px 4px #0005);
		opacity: 1;
	}
	.shelf button[aria-pressed='true'] {
		border-color: #ffdc81;
	}
	.celebrate {
		background: #fff3ce;
		padding: 4px 14px;
		gap: 6px;
	}
	@media (prefers-reduced-motion: no-preference) {
		.shelf span {
			transition: transform 0.23s;
		}
		.shelf button:is(:hover, :focus-visible) span {
			transform: translateY(-5px) rotate(7deg);
		}
	}
	@container (max-width:720px) {
		.inside {
			grid-template-columns: minmax(0, 1fr);
			gap: 12px;
		}
		.cover {
			padding-top: 145px;
		}
		.cover:before {
			background: linear-gradient(transparent 8%, #0a264255 30%, #08243bf7 64%);
		}
		.copy {
			width: 100%;
			text-shadow: 0 2px 4px #08243b;
		}
		.cabinet {
			justify-content: center;
		}
	}
	@container (max-width:340px) {
		.shelf {
			grid-template-columns: repeat(3, 1fr);
		}
	}
</style>
