<script lang="ts">
	import { asset } from '$app/paths';
	import { tick } from 'svelte';
	import { pondText } from '#lib/i18n/pond';
	import { games, pondMarks, pondRounds, type PondGame, type Round } from '#lib/learning/pond';
	import { openJournalMarks, type StampStorage } from '#lib/learning/journal-marks';
	import type { AgeBand, ChildProfile, Locale } from '#lib/types';
	import PondBoard from './PondBoard.svelte';
	import TrailGuide from './TrailGuide.svelte';
	import Icon from './Icon.svelte';
	let {
		locale,
		contentLocale,
		band,
		heroId,
		avatar,
		storage,
		mounted,
		play
	}: {
		locale: Locale;
		contentLocale: Locale;
		band: AgeBand;
		heroId?: string;
		avatar?: ChildProfile['avatar'];
		storage?: StampStorage | null;
		mounted: boolean;
		play: (cue: 'flash' | 'hop' | 'stamp') => void;
	} = $props();
	let ui = $derived(pondText(locale)),
		copy = $derived(pondText(contentLocale));
	let log = $derived(openJournalMarks('firefly-pond', pondMarks, heroId, storage));
	let game = $state<PondGame | null>(null);
	let round = $state<Round>(0),
		success = $state(false),
		tried = $state(false);
	let heading = $state<HTMLHeadingElement>();
	let pond: HTMLElement;
	const id = $props.id();
	async function open(next: PondGame | null, r: Round = 0) {
		const previous = game;
		game = next;
		round = r;
		tried = false;
		success = false;
		await tick();
		if (next) heading?.focus();
		else pond.querySelector<HTMLButtonElement>('[data-open="' + previous + '"]')?.focus();
	}
	function respond(win: boolean) {
		tried = true;
		success = win;
		if (game && win) {
			play('stamp');
			if (round === 2) log.mark(`${band}/${game}`);
		}
	}
</script>

<section id="firefly-pond" bind:this={pond} aria-labelledby={id}>
	{#if !game}
		<div class="cover">
			<img src={asset('world/firefly-pond.webp')} alt="" loading="lazy" width="1200" height="800" />
			<div class="copy">
				<h2 {id}>{ui.title}</h2>
				<p lang={contentLocale}>{copy.intro}</p>
				<div class="row">
					{#each games as key (key)}
						<button type="button" disabled={!mounted} data-open={key} onclick={() => open(key)}>
							<Icon name={key === 'flight' ? 'leaf' : 'spark'} size={21} />{ui[key]}
							{#if $log.includes(`${band}/${key}`)}<span aria-label={ui.medal} role="img">
									★
								</span>{:else}<Icon name="arrow" size={18} />{/if}
						</button>
					{/each}
				</div>
			</div>
		</div>
	{:else}
		{@const active = game}
		<div class="top">
			<h2 {id} tabindex="-1" bind:this={heading}>{ui[game]} · {round + 1}/3</h2>
			<button type="button" onclick={() => open(null)}>
				{ui.close}<Icon name="close" size={17} />
			</button>
		</div>
		{#key active + round}
			<div class="inside">
				<TrailGuide
					{avatar}
					{locale}
					{contentLocale}
					topic={game}
					scene={asset('world/firefly-pond.webp')}
					{success}
					thinking={tried && !success}
				/>
				<div class="play">
					<PondBoard
						{locale}
						language={contentLocale}
						{game}
						{band}
						{round}
						onresult={respond}
						onnote={play}
					/>
					{#if success}
						<div class="done">
							{#if round === 2}<strong role="status">★ {ui.medal}</strong>{/if}
							<button type="button" onclick={() => open(active, pondRounds[round + 1] ?? 0)}>
								{round === 2 ? ui.again : ui.next}<Icon name="arrow" size={18} />
							</button>
						</div>
					{/if}
				</div>
			</div>
		{/key}
	{/if}
</section>

<style>
	section {
		border-radius: 24px;
		overflow: hidden;
		background: #0b243d;
		color: #fff4d6;
		margin-block: 24px;
		scroll-margin-top: 24px;
		container-type: inline-size;
	}
	.cover {
		position: relative;
		isolation: isolate;
	}
	.cover img,
	.cover::before {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 62%;
		z-index: -2;
	}
	.cover::before {
		content: '';
		background: linear-gradient(90deg, #091c37f7, #0b2440d6 35%, transparent 84%);
		z-index: -1;
	}
	.copy {
		padding: clamp(22px, 4cqw, 52px);
		max-width: 640px;
	}
	h2 {
		font: 800 clamp(1.7rem, 4cqw, 3rem)/1.12 var(--font-display);
		letter-spacing: -0.03em;
		color: inherit;
		margin: 0;
	}
	p {
		font-size: 1rem;
		line-height: 1.55;
		max-width: 42ch;
		margin: 15px 0 24px;
	}
	.row,
	.top,
	.done {
		display: flex;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
	}
	button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 9px;
		min-height: 44px;
		background: #ffcf61;
		border: none;
		color: #142d46;
		box-shadow: 0 4px #b25e28;
		border-radius: 26px;
		font: 800 0.95rem/1.3 var(--font-display);
		padding: 10px 18px;
	}
	button:focus-visible {
		outline: 3px solid #54cbbd;
		outline-offset: 4px;
	}
	.row button:nth-child(2) {
		background: #aef4e6;
		box-shadow: 0 4px #288b84;
	}
	.top {
		justify-content: space-between;
		padding: 15px 5%;
	}
	.top h2 {
		font-size: 1.36rem;
	}
	.top button {
		background: #1d435a;
		color: white;
		box-shadow: none;
	}
	.inside {
		max-width: 720px;
		margin: auto;
		background: #fff8e6;
	}
	.play {
		padding: clamp(12px, 4cqw, 28px);
	}
	.done {
		justify-content: center;
		margin-top: 18px;
		color: #0b384d;
	}
	@container (max-width:640px) {
		.cover {
			padding-top: 120px;
		}
		.cover::before {
			background: linear-gradient(0deg, #071d37 32%, #0b2440d6 61%, transparent 97%);
		}
		.cover img {
			object-position: 75% 50%;
		}
		.row button {
			width: 100%;
		}
		.top h2 {
			font-size: 1rem;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		button {
			transition: translate 0.18s;
		}
		button:hover {
			translate: 0 -3px;
		}
		.cover img {
			animation: drift 18s ease-in-out infinite alternate;
		}
		@keyframes drift {
			to {
				transform: scale(1.055);
			}
		}
	}
</style>
