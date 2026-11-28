<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { formatMessage } from '#lib/i18n/index';
	import { moonGardenCopy } from '#lib/i18n/moon-garden';
	import {
		gardenBoard,
		gardenHint,
		layGardenTile,
		routeReady,
		type GardenError
	} from '#lib/learning/moon-garden';
	import type { AgeBand, Locale } from '#lib/types';

	let {
		locale,
		ageBand,
		oncomplete,
		onrestart
	}: {
		locale: Locale;
		ageBand: AgeBand;
		oncomplete: () => void;
		onrestart?: () => void;
	} = $props();

	const id = $props.id();
	function newRound(age: AgeBand, round: number) {
		const start = gardenBoard(age, round).start;
		return {
			age,
			round,
			route: [start],
			focus: start,
			hint: undefined as number | undefined,
			error: undefined as GardenError | undefined,
			phase: 'planning' as 'planning' | 'running' | 'bloomed',
			cursor: 0
		};
	}
	let game = $state<ReturnType<typeof newRound>>();
	let run = $derived(game?.age === ageBand ? game : newRound(ageBand, 0));
	let board = $derived(gardenBoard(ageBand, run.round));
	let ready = $derived(routeReady(board, run.route));
	let visited = $derived(board.beds.filter((cell) => run.route.includes(cell)).length);
	let sown = $derived(new Set(run.route.slice(0, run.cursor + 1)));
	let vehicle = $derived(run.route[run.cursor]);
	let track = $derived(
		run.route
			.map((cell) => (cell % board.width) + 0.5 + ',' + (Math.floor(cell / board.width) + 0.5))
			.join(' ')
	);
	let t = $derived(moonGardenCopy[locale]);
	let table: HTMLDivElement;
	let heading = $state<HTMLHeadingElement>();
	let harvest = $state<HTMLDivElement>();
	let mounted = $state(false);
	let reduced = $state(false);

	onMount(() => {
		const query = matchMedia('(prefers-reduced-motion: reduce)');
		const update = () => {
			reduced = query.matches;
		};
		update();
		query.addEventListener('change', update);
		mounted = true;
		return () => query.removeEventListener('change', update);
	});

	function position(cell: number) {
		return formatMessage(t.position, {
			row: Math.floor(cell / board.width) + 1,
			column: (cell % board.width) + 1
		});
	}
	let message = $derived.by(() => {
		if (run.error) return t[run.error];
		if (run.phase === 'running') return t.moving;
		if (run.hint !== undefined) {
			const instruction = run.route.includes(run.hint) ? t.backHint : t.nextHint;
			return formatMessage(instruction, { position: position(run.hint) });
		}
		return ready && run.phase === 'planning' ? t.ready : '';
	});

	function pick(cell: number) {
		if (run.phase !== 'planning') return;
		const result = layGardenTile(board, run.route, cell);
		game = { ...run, route: result.route, focus: cell, hint: undefined, error: result.error };
	}
	function hint() {
		game = { ...run, error: undefined, hint: gardenHint(board, run.route) };
	}
	function moveFocus(e: KeyboardEvent, cell: number) {
		const x = cell % board.width;
		const y = Math.floor(cell / board.width);
		const neighbours: Record<string, number> = {
			ArrowLeft: x > 0 ? cell - 1 : cell,
			ArrowRight: x < board.width - 1 ? cell + 1 : cell,
			ArrowUp: y > 0 ? cell - board.width : cell,
			ArrowDown: y < board.height - 1 ? cell + board.width : cell
		};
		if (!Object.hasOwn(neighbours, e.key)) return;
		const next = neighbours[e.key];
		e.preventDefault();
		game = { ...run, focus: next };
		table.querySelector<HTMLButtonElement>('[data-cell="' + next + '"]')?.focus();
	}
	function send() {
		if (run.phase !== 'planning' || !ready) return;
		game = { ...run, phase: 'running', cursor: 0, hint: undefined, error: undefined };
	}
	async function finish() {
		if (run.phase !== 'running' || !ready) return;
		game = { ...run, phase: 'bloomed', cursor: run.route.length - 1 };
		oncomplete();
		await tick();
		harvest?.focus({ preventScroll: true });
	}
	$effect(() => {
		if (run.phase !== 'running') return;
		const snapshot = run;
		const finishNow = reduced;
		const handle = window.setTimeout(
			() => {
				if (snapshot !== run) return;
				if (finishNow || snapshot.cursor >= snapshot.route.length - 2) void finish();
				else game = { ...snapshot, cursor: snapshot.cursor + 1 };
			},
			finishNow ? 0 : 220
		);
		return () => window.clearTimeout(handle);
	});
	async function replay() {
		game = newRound(ageBand, run.round + 1);
		onrestart?.();
		await tick();
		heading?.focus();
	}
</script>

<section
	class="garden"
	lang={locale}
	data-moon-garden
	data-phase={run.phase}
	aria-labelledby={id + '-title'}
>
	<h3 id={id + '-title'} tabindex="-1" bind:this={heading}>{t.title}</h3>
	<p class="instruction">{t.instructions}</p>
	<p id={id + '-keys'} class="sr-only">{t.keyboard}</p>
	<div class="case">
		<div class="gauge">
			<span><i class="seed-mark" aria-hidden="true"></i>{t.beds}</span><b>
				{visited} / {board.beds.length}
			</b>
		</div>
		<div
			class="table"
			role="group"
			aria-label={t.board}
			aria-describedby={id + '-keys'}
			bind:this={table}
			style:--w={board.width}
			style:--h={board.height}
		>
			{#each board.tiles as tile, cell (cell)}
				{@const chosen = run.route.includes(cell)}
				{@const flowering = tile === 'bed' && sown.has(cell)}
				<button
					type="button"
					class="tile"
					data-cell={cell}
					data-kind={tile}
					data-hinted={run.hint === cell}
					class:chosen
					class:flowering
					class:end={cell === run.route[run.route.length - 1] && run.phase === 'planning'}
					disabled={!mounted || run.phase !== 'planning'}
					tabindex={run.focus === cell ? 0 : -1}
					aria-pressed={chosen}
					aria-label={position(cell) + ' · ' + t.tiles[tile]}
					onclick={() => pick(cell)}
					onkeydown={(event) => moveFocus(event, cell)}
				>
					{#if tile === 'pond'}
						<svg aria-hidden="true" viewBox="0 0 48 48">
							<path
								fill="#42969c"
								d="M6 29c-5-8 6-13 13-18s18-3 21 4c5 9 1 17-9 21S9 37 6 29Z"
							/><path
								fill="none"
								stroke="#a8ded0"
								stroke-linecap="round"
								stroke-width="2"
								d="M11 25q5-4 12-5m-2 10 11-3"
							/><ellipse fill="#86a885" cx="29" cy="15" rx="6" ry="3" />
						</svg>
					{:else if tile === 'seedling'}
						<svg aria-hidden="true" viewBox="0 0 48 48">
							<path fill="#2d6a55" d="M23 26Q4 27 7 10q15-2 17 11Q29 5 42 6q3 16-16 20Z" /><path
								stroke="#bfd799"
								fill="none"
								stroke-width="2.5"
								stroke-linecap="round"
								d="M24 36V22m0 4-10-9m11 8 10-12"
							/><ellipse cx="24" cy="37" rx="11" ry="2" fill="#896944" />
						</svg>
					{:else if tile === 'bed'}
						{#if flowering}
							<svg class="flower" aria-hidden="true" viewBox="0 0 48 48">
								<path d="M24 40V23m1 13 8-6" stroke="#a7ca89" stroke-width="3" fill="none" /><path
									d="M23 29Q6 30 13 20Q2 13 17 13Q21 1 26 12Q40 4 35 18Q47 23 34 27Q36 39 25 31Z"
									fill="#f2dffc"
									stroke="#b899ce"
									stroke-width="1.5"
								/><circle cx="25" cy="21" r="5" fill="#ffce79" />
							</svg>
						{:else}
							<svg aria-hidden="true" viewBox="0 0 48 48">
								<path
									fill="#782f56"
									stroke="#d399ad"
									stroke-width="1.3"
									d="M8 12q16-5 32 0v25q-16 5-32 0Z"
								/><path d="M11 31h26m-25 3h23" stroke="#bb7482" fill="none" opacity=".7" /><path
									fill="#ffe19b"
									d="M27 12c-6 8 0 13 8 11-5 9-18 7-18-2 0-5 5-9 10-9Z"
								/>
							</svg>
						{/if}
					{:else if tile === 'gate'}
						<svg aria-hidden="true" viewBox="0 0 48 48">
							<path d="M8 38V15q16-22 32 0v23" fill="none" stroke="#d8d0a2" stroke-width="3" /><path
								d="M12 36V20q12-11 24 0v16M17 17v18m7-20v20m7-18v18"
								fill="none"
								stroke="#e2ae68"
								stroke-width="2.5"
							/><path d="M7 35h34" stroke="#83755d" stroke-width="3" />
						</svg>
					{:else if tile === 'start'}
						<svg aria-hidden="true" viewBox="0 0 48 48">
							<path
								fill="#634f3d"
								stroke="#a98d67"
								stroke-width="2"
								d="M10 20l14-10 14 10v16H10Z"
							/><path fill="#263f38" d="M18 35V22h12v13Z" />
						</svg>
					{/if}
				</button>
			{/each}
			<svg
				class="ribbon"
				viewBox={'0 0 ' + board.width + ' ' + board.height}
				preserveAspectRatio="none"
				aria-hidden="true"
			>
				<polyline class="track-shadow" points={track} /><polyline class="track" points={track} />
			</svg>
			<div
				class="cart"
				aria-hidden="true"
				style:--x={vehicle % board.width}
				style:--y={Math.floor(vehicle / board.width)}
			>
				<svg viewBox="0 0 48 48">
					<ellipse fill="#102d28" opacity=".35" cx="25" cy="38" rx="18" ry="4" /><path
						fill="#bf8445"
						stroke="#ffdc99"
						stroke-width="2"
						d="M7 20h28l-3 13H13l-4-10H5v-3Z"
					/><path
						d="M16 20q0-10 11-10 4 10-7 12"
						fill="#a9c696"
						stroke="#3f7257"
						stroke-width="1.6"
					/><path d="m25 21 6-7" stroke="#e4cd90" stroke-width="2" /><circle
						cx="16"
						cy="35"
						r="5"
						fill="#343d38"
						stroke="#e1cf9e"
						stroke-width="2.5"
					/><circle cx="31" cy="35" r="5" fill="#343d38" stroke="#e1cf9e" stroke-width="2.5" />
				</svg>
			</div>
		</div>
	</div>
	<div class="controls">
		{#if run.phase === 'planning'}
			<button class="go" type="button" disabled={!mounted || !ready} onclick={send}>
				{t.send} <span aria-hidden="true">→</span>
			</button>
			<button
				type="button"
				disabled={!mounted || run.route.length < 2}
				onclick={() => pick(run.route[run.route.length - 2])}
			>
				{t.undo}
			</button>
			<button type="button" disabled={!mounted || ready} onclick={hint}>{t.hint}</button>
		{:else if run.phase === 'running'}
			<button type="button" class="go" onclick={finish}>
				{t.skip} <span aria-hidden="true">→</span>
			</button>
		{/if}
	</div>
	<p class="feedback" role="status">{message}</p>
	{#if run.phase === 'bloomed'}
		<div class="harvest" tabindex="-1" bind:this={harvest}>
			<span class="bloom-seal" aria-hidden="true">✿</span>
			<div>
				<strong>{t.titleWon}</strong>
				<p>{t.discovery}</p>
			</div>
			<button type="button" onclick={replay}>{t.replay}</button>
		</div>
	{/if}
</section>

<style>
	.garden {
		color: #253d34;
		min-width: 0;
	}
	h3 {
		font: 600 clamp(1.4rem, 3vw, 2rem)/1.1 var(--font-display);
		margin: 0;
	}
	.instruction,
	.feedback {
		margin: 0.55rem 0 0.8rem;
		font-size: 0.88rem;
		line-height: 1.5;
	}
	.case {
		max-width: 438px;
		margin: auto;
		padding: 8px;
		border: 1px solid #6c806b;
		border-radius: 16px;
		background: linear-gradient(150deg, #254640, #142e35);
		box-shadow: inset 0 0 0 3px #385b4c;
	}
	.gauge {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: 1px 6px 8px;
		color: #f6ecd3;
		font-size: 0.76rem;
	}
	.gauge span {
		display: flex;
		align-items: center;
		gap: 7px;
	}
	.seed-mark {
		width: 12px;
		height: 12px;
		display: inline-block;
		border-radius: 50%;
		box-shadow: -4px 2px #ffe29b;
		transform: translateY(-1px) rotate(-20deg);
	}
	.table {
		position: relative;
		display: grid;
		grid-template-columns: repeat(var(--w), minmax(0, 1fr));
		aspect-ratio: var(--w) / var(--h);
		isolation: isolate;
		border-radius: 9px;
		background: #355748;
	}
	.tile {
		min-width: 0;
		min-height: 0;
		position: relative;
		display: grid;
		place-items: center;
		padding: 0;
		border-radius: 5px;
		border: 2px solid #314e43;
		background:
			radial-gradient(ellipse at 25% 30%, #b7a27855 0 1px, transparent 1.7px),
			radial-gradient(ellipse at 77% 63%, #524f3c70 0 1px, transparent 1.8px),
			linear-gradient(145deg, #938766, #6b7053);
		background-size:
			13px 15px,
			17px 13px,
			100% 100%;
		cursor: pointer;
		touch-action: manipulation;
	}
	.tile[data-kind='pond'] {
		background: linear-gradient(155deg, #466e6b, #365856);
	}
	.tile[data-kind='seedling'] {
		background: linear-gradient(155deg, #728861, #587656);
	}
	.tile[data-kind='bed'] {
		background: linear-gradient(150deg, #94755c, #6a5d4f);
	}
	.tile[data-kind='gate'] {
		background: linear-gradient(150deg, #6d8770, #4e685b);
	}
	.tile.chosen {
		background-color: #b7a271;
		box-shadow: inset 0 0 0 2px #e6ca93;
	}
	.tile.end::after {
		content: '';
		position: absolute;
		inset: 8%;
		border: 1.5px dashed #fff6ca;
		border-radius: 6px;
	}
	.tile:focus-visible,
	.tile[data-hinted='true'] {
		z-index: 4;
		outline: 3px solid #fbf0a4;
		outline-offset: -3px;
	}
	.tile[data-hinted='true']::after {
		content: '✧';
		position: absolute;
		top: 1px;
		right: 4px;
		color: #112d29;
		background: #ffdf8a;
		border-radius: 50%;
		width: 16px;
		height: 16px;
		line-height: 16px;
		font-weight: bold;
	}
	.tile:disabled {
		opacity: 1;
		cursor: default;
	}
	.tile svg {
		width: 78%;
		height: 78%;
		display: block;
		position: relative;
		z-index: 2;
		pointer-events: none;
	}
	.ribbon {
		width: 100%;
		height: 100%;
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 1;
		fill: none;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.track-shadow {
		stroke: #615736;
		stroke-width: 0.14;
	}
	.track {
		stroke: #ffdc88;
		stroke-width: 0.065;
		stroke-dasharray: 0.1 0.09;
	}
	.cart {
		position: absolute;
		inset: 0 auto auto 0;
		width: calc(100% / var(--w));
		height: calc(100% / var(--h));
		display: grid;
		place-items: center;
		transform: translate(calc(var(--x) * 100%), calc(var(--y) * 100%));
		pointer-events: none;
		z-index: 5;
	}
	.cart svg {
		width: 77%;
		height: 77%;
		filter: drop-shadow(0 2px 2px #16332a75);
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
		margin-top: 12px;
	}
	.controls button,
	.harvest button {
		background: #f1efdf;
		color: #29473b;
		min-height: 44px;
		border: 1px solid #a2ad94;
		border-radius: 9px;
		font: 650 0.8rem/1.25 var(--font-body);
		padding: 7px 12px;
	}
	.controls .go {
		background: #285240;
		color: #fff4cc;
		border-color: #27513f;
	}
	.controls button:disabled {
		opacity: 0.5;
	}
	.feedback {
		margin: 6px 0 0;
	}
	.feedback:empty {
		margin: 0;
	}
	.harvest {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 10px 12px;
		align-items: center;
		margin-top: 10px;
		border: 1px solid #a0ad8b;
		border-radius: 14px;
		background: #e2e8cc;
		padding: 13px;
	}
	.harvest p {
		margin: 3px 0 0;
		font-size: 0.85rem;
		line-height: 1.4;
	}
	.harvest button {
		grid-column: 2;
		justify-self: start;
	}
	.bloom-seal {
		font-size: 1.8rem;
		color: #f1d4f4;
		background: #3a6454;
		width: 42px;
		height: 42px;
		display: grid;
		place-items: center;
		border-radius: 50%;
	}
	@media (prefers-reduced-motion: no-preference) {
		.cart {
			transition: transform 0.19s ease-in-out;
		}
		.flowering .flower {
			animation: unfold 0.4s ease-out both;
		}
		@keyframes unfold {
			from {
				transform: scale(0.55) rotate(-14deg);
			}
		}
	}
</style>
