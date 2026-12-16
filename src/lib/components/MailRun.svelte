<script lang="ts">
	import type { ChildProfile } from '#lib/types';
	import TrailGuide from './TrailGuide.svelte';
	import { asset } from '$app/paths';
	import { onDestroy, tick } from 'svelte';
	import type { Locale, AgeBand } from '#lib/types';
	import { mailText } from '#lib/i18n/mail-run';
	import { openJournalMarks, type StampStorage } from '#lib/learning/journal-marks';
	import {
		directions,
		gear,
		mailBoard,
		mailCollection,
		mailMark,
		mailMarks,
		mailPosts,
		sail,
		shortestDelivery,
		type Gear,
		type MailPost,
		type Move
	} from '#lib/learning/mail-run';
	let {
		avatar,
		locale,
		contentLocale,
		band,
		heroId,
		storage,
		mounted
	}: {
		avatar?: ChildProfile['avatar'];
		locale: Locale;
		contentLocale: Locale;
		band: AgeBand;
		heroId?: string;
		storage?: StampStorage | null;
		mounted: boolean;
	} = $props();
	const id = $props.id();
	let ui = $derived(mailText[locale]);
	let copy = $derived(mailText[contentLocale]);
	let journal = $derived(openJournalMarks(mailCollection, mailMarks, heroId, storage));
	let post = $state<MailPost | null>(null);
	let current = $derived(post ?? 'reed');
	let board = $derived(mailBoard(band, current));
	let target = $derived(shortestDelivery(board));
	let plan = $state<Move[]>([]);
	let tool = $state<Gear>('pole');
	let result = $state<ReturnType<typeof sail> | null>(null);
	let frame = $state(0);
	let running = $state(false);
	let successful = $derived(!running && result?.status === 'delivered');
	let position = $derived(result?.path[frame] ?? board.start);
	let trace = $derived(result?.path.slice(0, frame + 1) ?? []);
	let stamps = $derived(mailPosts.filter((p) => $journal.includes(mailMark(band, p))));
	let seals = $derived(mailPosts.filter((p) => $journal.includes(mailMark(band, p, true))));
	const arrows = { north: '↑', east: '→', south: '↓', west: '←' };
	const icons = {
		C: '⚑',
		D: '⚓',
		P: '✉',
		'#': '▲',
		'.': '≈',
		s: '≋',
		f: '☁',
		a: '∩',
		r: '⚯',
		'*': '✦'
	};
	type Tile = keyof typeof icons;
	let tiles = $derived(Array.from(board.cells) as Tile[]);
	const gearIcon = { pole: '╱', lantern: '☀', mast: '⚑', line: '⚯', chart: '✦' };
	const sheetPositions = ['0 0', '100% 0', '0 100%', '100% 100%'];
	const tileSheets = (['terrain', 'crossings', 'cargo'] as const).map(
		(sheet) => 'url("' + asset(`world/mail-run/${sheet}.webp`) + '")'
	);
	const tileIndex: Record<Tile, number> = {
		'.': 0,
		'#': 1,
		C: 2,
		D: 3,
		s: 4,
		f: 5,
		a: 6,
		P: 7,
		r: 8,
		'*': 9
	};
	const collectedIndex: Partial<Record<Tile, number>> = { P: 0, r: 10, '*': 11 };
	const gearArt = [0, 1, 2, 0, 1];
	const stampArt = [0, 1, 2, 2, 3];
	let nextGear = $derived(gear[mailPosts.indexOf(current) + 1]);
	let timer: ReturnType<typeof setInterval> | undefined;
	let root: HTMLElement;
	onDestroy(() => clearInterval(timer));
	async function open(p: MailPost | null) {
		const last = post;
		clearInterval(timer);
		running = false;
		result = null;
		frame = 0;
		plan = [];
		tool = 'pole';
		post = p;
		await tick();
		root
			.querySelector<HTMLElement>(p ? '[data-instructions]' : `[data-post="${last}"]`)
			?.focus({ preventScroll: true });
	}
	function updatePlan(next: Move[]) {
		plan = next;
		result = null;
		frame = 0;
	}
	function voyage() {
		if (running || !plan.length || !post) return;
		const trip = sail(board, plan);
		result = trip;
		frame = 0;
		const finish = () => {
			clearInterval(timer);
			running = false;
			if (post && trip.status === 'delivered') {
				journal.mark(mailMark(band, post));
				if (plan.length === target) journal.mark(mailMark(band, post, true));
			}
		};
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || trip.path.length <= 1) {
			frame = trip.path.length - 1;
			finish();
			return;
		}
		running = true;
		timer = setInterval(() => {
			frame += 1;
			if (frame >= trip.path.length - 1) finish();
		}, 170);
	}
</script>

{#snippet itemArt(kind: 'stamp' | 'gear', index: number)}
	<span
		aria-hidden="true"
		class={'sprite ' + kind}
		class:extra={index >= 3}
		style:background-position={sheetPositions[(kind === 'gear' ? gearArt : stampArt)[index]]}
	></span>
{/snippet}

<section
	class="mail"
	id="mail-run"
	aria-labelledby={id}
	bind:this={root}
	style:--gear={'url("' + asset('world/mail-run/gear.webp') + '")'}
	style:--stamps={'url("' + asset('world/mail-run/stamps.webp') + '")'}
	style:--extra={'url("' + asset('world/mail-run/river-kit.webp') + '")'}
>
	<header>
		<img
			class:reed={current === 'reed'}
			src={asset(`world/mail-run/${current}.webp`)}
			alt=""
			width="1120"
			height="630"
			loading="lazy"
		/>
		<div>
			<h2 {id}>{ui.title}</h2>
			<span>
				{ui.stamps} · {stamps.length}/{mailPosts.length} &nbsp; {ui.perfect} · {seals.length}/{mailPosts.length}
			</span>
		</div>
	</header>
	<div class="body">
		{#if !post}
			<p lang={contentLocale}>{copy.intro}</p>
			<div class="posts">
				{#each mailPosts as p, i (p)}
					<button
						data-post={p}
						disabled={!mounted || (i > 0 && !stamps.includes(mailPosts[i - 1]))}
						onclick={() => open(p)}
					>
						{@render itemArt('stamp', i)}
						<span>
							<strong>{ui.posts[p]}</strong><small>
								{stamps.includes(p)
									? ui.replay
									: i === 0 || stamps.includes(mailPosts[i - 1])
										? ui.enter
										: ui.locked}
							</small>
						</span>
						{#if seals.includes(p)}<span class="sprite seal" title={ui.perfect}></span>{/if}
					</button>
				{/each}
			</div>
		{:else}
			<div class="row">
				<h3 tabindex="-1" data-instructions>{ui.posts[post]}</h3>
				<button onclick={() => open(null)}>{ui.back}</button>
			</div>
			{#key post}<TrailGuide
					{avatar}
					{locale}
					{contentLocale}
					scene={asset('world/night-ferry.webp')}
					topic="mail"
					success={successful}
				/>{/key}
			<p lang={contentLocale}>{copy.stories[post]}</p>
			<div class="play">
				<div>
					<div class="map" role="group" aria-label={ui.legend} style:--cols={board.width}>
						{#each tiles as tile, i (i)}
							{@const afterPickup = trace.includes(i) ? collectedIndex[tile] : undefined}
							{@const collected = afterPickup !== undefined}
							{@const art = afterPickup ?? tileIndex[tile]}
							<span
								data-tile={tile}
								style:background-image={tileSheets[Math.floor(art / 4)]}
								style:background-position={sheetPositions[art % 4]}
								class:track={trace.includes(i)}
								class:here={position === i}
								aria-label={ui.tiles[tile] +
									', ' +
									(Math.floor(i / board.width) + 1) +
									', ' +
									((i % board.width) + 1) +
									(collected ? ', ' + (tile === '*' ? ui.sighted : ui.pickedUp) : '') +
									(i === position ? ', ' + ui.here : '')}
								role="img"
							>
								{#if position === i}<i class="sprite boat"></i>
								{:else if tile !== '.'}<b class="symbol">{collected ? '✓' : icons[tile]}</b>{/if}
							</span>
						{/each}
					</div>
					<div class="legend">
						{#each Object.keys(icons) as k (k)}{#if k !== '.' && board.cells.includes(k)}<small>
									<b>{icons[k as Tile]}</b>
									{ui.tiles[k as Tile]}
								</small>{/if}{/each}
					</div>
				</div>
				<div class="console">
					{#if successful}
						<div class="reward" role="status">
							{@render itemArt('stamp', mailPosts.indexOf(post))}
							<div>
								<strong>{ui.delivered}</strong>
								<p>{ui.arrived} · {ui.posts[post]}</p>
							</div>
							{#if plan.length === target}<span class="sprite seal"></span><strong>
									{ui.precise}
								</strong>{/if}
							{#if nextGear}
								{@render itemArt('gear', gear.indexOf(nextGear))}
								<p>{ui.unlock} · {ui.gear[nextGear]}</p>{/if}
						</div>
						<button class="primary" onclick={() => open(null)}>{ui.back}</button>
					{:else}
						<p>{ui.guide}</p>
						<fieldset disabled={running}>
							<legend>{ui.equip}</legend>
							{#each gear as g, i (g)}<button
									data-gear={g}
									aria-pressed={tool === g}
									disabled={i > 0 && !stamps.includes(mailPosts[i - 1])}
									onclick={() => (tool = g)}
								>
									{@render itemArt('gear', i)}{ui.gear[g]}
								</button>{/each}
						</fieldset>
						<fieldset disabled={running || plan.length >= 64}>
							<legend>{ui.plot}</legend>{#each directions as d (d)}<button
									data-direction={d}
									aria-label={ui.directions[d]}
									title={ui.directions[d]}
									onclick={() => updatePlan([...plan, { direction: d, gear: tool }])}
								>
									{arrows[d]}
								</button>{/each}
						</fieldset>
						<div class="log">
							<strong>{ui.plan} · {plan.length}</strong>
							{#if plan.length}<ol>
									{#each plan as move, i (i)}<li
											class:failed={!running &&
												result &&
												(result.status === 'equipment' || result.status === 'shore') &&
												i + 1 === result.path.length}
											aria-label={ui.step +
												' ' +
												(i + 1) +
												', ' +
												ui.directions[move.direction] +
												', ' +
												ui.gear[move.gear]}
										>
											<span>{arrows[move.direction]}</span><small>{gearIcon[move.gear]}</small>
										</li>{/each}
								</ol>{:else}<p>{ui.empty}</p>{/if}
						</div>
						<div class="actions">
							<button
								disabled={running || !plan.length}
								onclick={() => updatePlan(plan.slice(0, -1))}
							>
								{ui.undo}
							</button><button disabled={running || !plan.length} onclick={() => updatePlan([])}>
								{ui.clear}
							</button><button class="primary" disabled={running || !plan.length} onclick={voyage}>
								{ui.sail}
							</button>
						</div>
						<div role="status">
							{#if result && !running}{#if result.status === 'equipment' || result.status === 'shore'}<strong>
										{ui.step}
										{result.path.length} ·
									</strong>{/if}{ui[result.status]}
								{result.status === 'equipment' && result.needed ? ui.gear[result.needed] : ''}
								{#if result.status === 'equipment' || result.status === 'shore'}<button
										onclick={() => updatePlan(plan.slice(0, result!.path.length - 1))}
									>
										{ui.edit}
									</button>{/if}{/if}
						</div>
					{/if}
					<small>
						{#if board.bearings.length}{ui.bearings} · {board.bearings.filter((i) =>
								trace.includes(i)
							).length}/{board.bearings.length} &nbsp;
						{/if}
						{ui.letters} · {board.parcels.filter((i) => trace.includes(i)).length}/{board.parcels
							.length} &nbsp; {ui.target} · {target}
						{ui.moves}
					</small>
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	.mail {
		margin-block: 24px;
		background: #f8f3e6;
		border: 1px solid #c8b78f;
		border-radius: 22px;
		overflow: hidden;
		color: #1c3b3b;
		font-family: var(--font-play-body, inherit);
		scroll-margin-top: 16px;
	}
	header {
		position: relative;
		height: clamp(170px, 25vw, 300px);
		background: #244b50;
		color: white;
	}
	header img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	header img.reed {
		object-position: center 32%;
	}
	header > div {
		position: absolute;
		inset: auto 0 0;
		padding: 35px clamp(16px, 3vw, 32px) 14px;
		background: linear-gradient(transparent, #102e32ed);
	}
	header span {
		font-weight: 650;
		font-size: 0.85rem;
	}
	h2,
	h3 {
		margin: 0;
		font-family: var(--font-play-display, inherit);
		color: inherit;
	}
	h2 {
		font-size: clamp(1.7rem, 4vw, 2.7rem);
	}
	p {
		margin: 0;
		line-height: 1.5;
	}
	.body {
		padding: clamp(14px, 3vw, 30px);
		display: grid;
		gap: 14px;
	}
	.row,
	.posts button,
	.actions,
	.legend {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.row {
		justify-content: space-between;
	}
	.posts {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 10px;
	}
	button {
		font: inherit;
		color: inherit;
		border: 1px solid #ada68f;
		background: #fffdf4;
		cursor: pointer;
		border-radius: 10px;
		padding: 8px 12px;
		min-height: 44px;
	}
	button:disabled {
		opacity: 0.63;
		cursor: default;
	}
	button:focus-visible {
		outline: 3px solid #2b6782;
		outline-offset: 2px;
	}
	.posts button {
		text-align: left;
	}
	.posts button small,
	.posts button strong {
		display: block;
	}
	.sprite {
		display: inline-block;
		width: 48px;
		height: 48px;
		flex: none;
		background-size: 200% 200%;
		border-radius: 12px;
	}
	.stamp,
	.seal {
		background-image: var(--stamps);
	}
	.seal,
	.boat {
		background-position: 100% 100%;
	}
	.gear,
	.boat {
		background-image: var(--gear);
	}
	.sprite.extra {
		background-image: var(--extra);
	}
	.gear {
		width: 32px;
		height: 32px;
	}
	.posts .seal {
		width: 30px;
		height: 30px;
		margin-left: auto;
	}
	.play {
		display: grid;
		grid-template-columns: minmax(200px, 360px) minmax(0, 1fr);
		gap: clamp(12px, 3vw, 32px);
	}
	.map {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		gap: 4px;
		background: #698e8a;
		padding: 6px;
		border: 2px solid #58736d;
		border-radius: 14px;
	}
	.map > span {
		position: relative;
		display: grid;
		place-items: center;
		aspect-ratio: 1;
		background: #c4e8e7;
		background-size: 200% 200%;
		background-repeat: no-repeat;
		border-radius: 7px;
		color: #24515a;
		font-size: clamp(1.1rem, 4vw, 1.9rem);
	}
	.map [data-tile='#'] {
		background-color: #b7c79e;
		color: #4a614c;
	}
	.map [data-tile='s'] {
		background-color: #e8cd90;
	}
	.map [data-tile='f'] {
		background-color: #d4dbe7;
	}
	.map [data-tile='a'] {
		background-color: #cab9aa;
	}
	.map [data-tile='r'] {
		background-color: #cce5bd;
	}
	.map [data-tile='*'] {
		background-color: #394969;
		color: #ffe39a;
	}
	.map [data-tile='D'],
	.map [data-tile='P'] {
		background-color: #ffe8a7;
	}
	.map .track {
		box-shadow: inset 0 0 0 3px #24736e;
	}
	.map .here {
		box-shadow: inset 0 0 0 3px #174950;
	}
	.symbol {
		position: absolute;
		right: 3px;
		bottom: 3px;
		display: grid;
		place-items: center;
		min-width: 1.45em;
		height: 1.45em;
		border-radius: 50%;
		color: #1c393c;
		background: #fff7db;
		font:
			bold clamp(0.7rem, 2.2vw, 0.95rem)/1 system-ui,
			sans-serif;
	}
	.boat {
		width: 80%;
		height: 80%;
		border-radius: 20%;
	}
	.legend,
	.actions {
		flex-wrap: wrap;
	}
	.legend {
		margin-top: 8px;
	}
	.legend b {
		color: #38646b;
	}
	.console {
		align-self: start;
		display: grid;
		gap: 12px;
	}
	.console fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
	}
	.console legend,
	.log > strong {
		font-weight: 750;
		font-size: 0.9rem;
		margin-bottom: 5px;
	}
	.console fieldset button {
		display: flex;
		gap: 5px;
		align-items: center;
		justify-content: center;
	}
	.console button[aria-pressed='true'] {
		border: 2px solid #27675d;
		background: #dbeddb;
	}
	.console [data-direction] {
		font-size: 1.4rem;
		min-width: 44px;
	}
	.primary {
		background: #235954;
		color: white;
		font-weight: 700;
	}
	.log {
		background: #e9e4d5;
		border-radius: 10px;
		padding: 10px;
	}
	.log ol {
		list-style: none;
		padding: 0;
		margin: 3px 0;
		display: flex;
		gap: 4px;
		flex-wrap: wrap;
	}
	.log li {
		padding: 2px 6px;
		border-radius: 4px;
		background: white;
	}
	.log .failed {
		outline: 2px solid #95432c;
	}
	.log small {
		font-size: 0.7em;
	}
	.reward {
		display: grid;
		align-items: center;
		grid-template-columns: auto 1fr;
		gap: 10px;
		background: #ffedbb;
		border-radius: 12px;
		padding: 13px;
	}
	@media (max-width: 780px) {
		.posts {
			grid-template-columns: 1fr;
		}
		.play {
			grid-template-columns: 1fr;
		}
		.map {
			max-width: 360px;
		}
	}
</style>
