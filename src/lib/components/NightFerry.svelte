<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { formatMessage } from '#lib/i18n/index';
	import { ferryGameCopy } from '#lib/i18n/ferry-game';
	import {
		ferryChart,
		ferryHint,
		ferryJourney,
		type FerryDock,
		type FerryError,
		type FerryMove
	} from '#lib/learning/night-ferry';
	import type { AgeBand, Locale } from '#lib/types';
	import FerrySymbol from './FerrySymbol.svelte';
	import FerryRiverChart from './FerryRiverChart.svelte';

	let {
		locale,
		ageBand,
		initialRound = 0,
		oncomplete,
		onrestart
	}: {
		locale: Locale;
		ageBand: AgeBand;
		initialRound?: number;
		oncomplete: (round: number) => void;
		onrestart?: () => void;
	} = $props();
	const id = $props.id();
	function newRun(age: AgeBand, round: number) {
		return {
			age,
			round,
			moves: [] as FerryMove[],
			phase: 'planning' as 'planning' | 'sailing' | 'arrived',
			cursor: 0,
			error: undefined as FerryError | undefined,
			help: null as ReturnType<typeof ferryHint>
		};
	}
	let game = $state<ReturnType<typeof newRun>>();
	let run = $derived(game?.age === ageBand ? game : newRun(ageBand, initialRound));
	let chart = $derived(ferryChart(ageBand, run.round));
	let journey = $derived(ferryJourney(chart, run.moves));
	let frame = $derived(run.phase === 'sailing' ? journey.frames[run.cursor] : journey.state);
	let frames = $derived(
		run.phase === 'sailing' ? journey.frames.slice(0, run.cursor + 1) : journey.frames
	);
	let left = $derived((chart.budget ?? 0) - frame.spent);
	let t = $derived(ferryGameCopy[locale]);
	let mounted = $state(false);
	let reduced = $state(false);
	let heading = $state<HTMLHeadingElement>();
	let result = $state<HTMLHeadingElement>();
	let reading = $derived.by(() => {
		if (run.error) return t.errors[run.error];
		const help = run.help;
		if (help?.kind === 'undo') return formatMessage(t.undoHint, { count: help.count });
		if (help?.kind === 'move')
			return help.move === 'wait'
				? t.waitHint
				: formatMessage(t.nextHint, { dock: t.docks[help.move] });
		if (run.phase === 'sailing') return t.sailing;
		if (run.phase === 'arrived') return formatMessage(t.final, { dock: t.docks.lighthouse });
		if (journey.delivered) return t.ready;
		if (!run.moves.length) return t.home;
		return formatMessage(t.picked, { dock: t.docks[frame.dock] });
	});

	onMount(() => {
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		const changed = () => {
			reduced = media.matches;
		};
		changed();
		media.addEventListener('change', changed);
		mounted = true;
		return () => media.removeEventListener('change', changed);
	});
	function add(move: FerryMove) {
		if (run.phase !== 'planning') return;
		const moves = [...run.moves, move];
		const { error } = ferryJourney(chart, moves);
		game = { ...run, moves: error ? run.moves : moves, error, help: null };
	}
	function undo() {
		if (run.phase !== 'planning' || !run.moves.length) return;
		game = { ...run, moves: run.moves.slice(0, -1), error: undefined, help: null };
	}
	function hint() {
		if (run.phase !== 'planning') return;
		game = { ...run, help: ferryHint(chart, run.moves), error: undefined };
	}
	function sail() {
		if (run.phase !== 'planning') return;
		if (!journey.delivered) {
			game = { ...run, error: 'unfinished', help: null };
			return;
		}
		game = { ...run, phase: 'sailing', cursor: 0, error: undefined, help: null };
	}
	async function arrive() {
		if (run.phase !== 'sailing' || !journey.delivered) return;
		game = { ...run, phase: 'arrived', cursor: journey.frames.length - 1 };
		oncomplete(run.round);
		await tick();
		result?.focus({ preventScroll: true });
	}
	$effect(() => {
		if (run.phase !== 'sailing') return;
		const snapshot = run;
		const fast = reduced;
		const handle = window.setTimeout(
			() => {
				if (run !== snapshot) return;
				if (fast || snapshot.cursor === journey.frames.length - 1) void arrive();
				else game = { ...snapshot, cursor: snapshot.cursor + 1 };
			},
			fast ? 0 : 350
		);
		return () => window.clearTimeout(handle);
	});
	async function replay() {
		game = newRun(ageBand, run.round + 1);
		onrestart?.();
		await tick();
		heading?.focus();
	}
	function name(move: FerryMove) {
		return move === 'wait' ? t.plannedWait : t.docks[move];
	}
</script>

<section
	class="voyage"
	lang={locale}
	aria-labelledby={id + '-title'}
	data-ferry-game
	data-round={run.round}
	data-phase={run.phase}
	data-ferry-planned={run.moves.length}
	data-ferry-cursor={run.cursor}
>
	<h3 id={id + '-title'} tabindex="-1" bind:this={heading}>{t.title}</h3>
	<p class="instructions">{t.instructions[ageBand]}</p>
	<div class="case">
		<div class="ticket">
			<div class="ticket-head">
				<strong>{t.ticket}</strong><span>{frame.visited} / {chart.manifest.length}</span>
			</div>
			<ol aria-label={t.ticket}>
				{#each [...chart.manifest, 'lighthouse' as const] as dock (dock)}
					{@const received =
						dock === 'lighthouse' ? frame.dock === 'lighthouse' : frame.collected.includes(dock)}
					<li class:received class:destination={dock === 'lighthouse'}>
						<span class="ticket-icon">
							<FerrySymbol name={dock} size={24} />
							{#if received}<i aria-hidden="true">✓</i>{/if}
						</span>
						<span>{t.docks[dock]}</span>
						{#if received}<span class="sr">{t.received}</span>{/if}
						{#if dock === 'lighthouse'}<span class="sr">{t.finish}</span>{/if}
					</li>
				{/each}
			</ol>
		</div>
		{#if chart.budget !== null}
			<div class="meters">
				<span>
					<FerrySymbol name="oil" size={15} />{t.oil}<strong data-oil-left={left}>
						{left} / {chart.budget}
					</strong>
				</span>
				{#if ageBand === '10-12'}
					<span class="signal">
						<i class:amber={frame.tide === 'high'} aria-hidden="true">
							{frame.tide === 'high' ? '▲' : '●'}
						</i>{t.tide}<strong data-signal={frame.tide}>{t[frame.tide]}</strong>
					</span>
				{/if}
			</div>
		{/if}
		<FerryRiverChart
			{locale}
			{chart}
			{frames}
			{frame}
			hinted={run.help?.kind === 'move' ? run.help.move : undefined}
			sailing={run.phase === 'sailing'}
			enabled={mounted && run.phase === 'planning'}
			onpick={add}
		/>
		{#if chart.budget !== null}
			<details class="legend">
				<summary>{t.channelGuide}</summary>
				<ul>
					{#each chart.channels as channel (channel.a + channel.b)}
						<li>
							{t.docks[channel.a]} ↔ {t.docks[channel.b]} · {formatMessage(t.leg, {
								cost: channel.cost
							})}
							{#if channel.tide}<span>
									· {channel.tide === 'high' ? '▲ ' + t.highGate : '● ' + t.lowGate}
								</span>{/if}
						</li>
					{/each}
				</ul>
			</details>
		{/if}
		<div class="pilot">
			<strong class="course-title">{t.route}</strong>
			<ol class="course" aria-label={t.route}>
				<li>
					<FerrySymbol name="greenhouse" size={24} /><span class="sr">{t.docks.greenhouse}</span>
				</li>
				{#each run.moves as move, i (i)}
					<li class:current={run.phase === 'sailing' && run.cursor === i + 1}>
						<span aria-hidden="true">›</span><FerrySymbol name={move} size={24} /><span class="sr">
							{name(move)}
						</span>
					</li>
				{/each}
			</ol>
			<p class="feedback" role="status" data-ferry-feedback data-error={run.error ?? ''}>
				{reading}
			</p>
			{#if run.phase === 'planning'}
				<div class="controls">
					<button type="button" class="launch" data-ferry-sail disabled={!mounted} onclick={sail}>
						{t.sail}<span aria-hidden="true">→</span>
					</button>
					{#if ageBand === '10-12'}<button
							type="button"
							class:hinted={run.help?.kind === 'move' && run.help.move === 'wait'}
							data-ferry-wait
							disabled={!mounted || journey.delivered}
							onclick={() => add('wait')}
						>
							<FerrySymbol name="wait" size={14} />{t.wait}
						</button>{/if}
					<button
						type="button"
						data-ferry-undo
						disabled={!mounted || !run.moves.length}
						onclick={undo}
					>
						{t.undo}
					</button>
					<button
						type="button"
						data-ferry-hint
						disabled={!mounted || journey.delivered}
						onclick={hint}
					>
						{t.hint}
					</button>
				</div>
			{:else if run.phase === 'sailing'}
				<button type="button" data-ferry-skip onclick={() => void arrive()}>{t.skip}</button>
			{/if}
		</div>
	</div>
	{#if run.phase === 'arrived'}
		<div class="receipt" data-ferry-arrival>
			<FerrySymbol name="boat" size={37} />
			<div>
				<h4 tabindex="-1" bind:this={result}>{t.arrived}</h4>
				<p>{formatMessage(t.summary[ageBand], { oil: left })}</p>
			</div>
			<button type="button" data-ferry-replay onclick={replay}>{t.replay}</button>
		</div>
	{/if}
</section>

<style>
	.voyage {
		min-width: 0;
		color: #1e3a38;
	}
	h3 {
		margin: 0;
		color: #183b3a;
		font: 600 clamp(1.4rem, 2.9vw, 2.15rem)/1.12 var(--font-display, Georgia);
		overflow-wrap: anywhere;
	}
	.instructions {
		margin: 0.55rem 0 0.9rem;
		font-size: 0.94rem;
		line-height: 1.45;
	}
	.case {
		border: 1px solid #375e5d;
		border-radius: 14px;
		overflow: hidden;
		background: #e9e3c9;
		box-shadow: 0 3px 0 #abb49a;
	}
	.ticket {
		background: linear-gradient(95deg, #e4daba, #f9efd4 38%, #efe5c6);
		padding: 10px 12px 8px;
	}
	.ticket-head,
	.meters,
	.meters span,
	.ticket ol,
	.controls,
	.course,
	.receipt,
	.pilot button,
	.receipt button {
		display: flex;
		align-items: center;
	}
	.ticket-head {
		justify-content: space-between;
		padding-bottom: 5px;
		border-bottom: 1px dashed #a9a884;
		font: 0.83rem/1.4 var(--font-body, system-ui);
	}
	.ticket-head span {
		font-variant-numeric: tabular-nums;
		color: #3f5d50;
		font-weight: 700;
	}
	.ticket ol,
	.course,
	.legend ul {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.ticket ol {
		display: grid;
		grid-auto-columns: minmax(0, 1fr);
		grid-auto-flow: column;
		text-align: center;
		align-items: start;
		gap: 5px;
		margin-top: 6px;
	}
	.ticket li {
		display: grid;
		justify-items: center;
		align-items: center;
		gap: 1px;
		color: #2a443b;
		font-size: clamp(0.67rem, 1.6vw, 0.8rem);
		font-weight: 700;
		line-height: 1.15;
		overflow-wrap: anywhere;
	}
	.ticket-icon {
		position: relative;
		display: grid;
		place-items: center;
		min-height: 28px;
	}
	.ticket-icon i {
		position: absolute;
		right: -7px;
		bottom: 0;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: #346654;
		color: white;
		font: 700 10px/14px system-ui;
	}
	.destination {
		border-left: 1px dashed #a5a27e;
	}
	.meters {
		flex-wrap: wrap;
		gap: 5px 14px;
		background: #193f45;
		color: #e2e8d3;
		padding: 7px 11px;
		font: 600 0.74rem/1.32 var(--font-body, system-ui);
	}
	.meters span {
		gap: 5px;
		flex-wrap: wrap;
	}
	.meters strong {
		color: #ffdc93;
		font-weight: 750;
	}
	.signal i {
		color: #99dfff;
		font-style: normal;
	}
	.signal i.amber {
		color: #ffd27a;
	}
	.legend {
		padding: 0 12px;
		background: #e6ecda;
		font-size: 0.78rem;
		line-height: 1.4;
		border-bottom: 1px solid #b9c4ab;
	}
	.legend summary {
		width: fit-content;
		cursor: pointer;
		padding: 9px 0;
		color: #284e44;
		font-weight: 680;
	}
	.legend ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr));
		gap: 3px 12px;
		padding-bottom: 8px;
	}
	.pilot {
		padding: 10px 12px 12px;
		background: #f4edda;
	}
	.course-title {
		font-size: 0.81rem;
	}
	.course {
		flex-wrap: wrap;
		gap: 1px;
		margin-top: 2px;
	}
	.course li {
		display: flex;
		align-items: center;
		gap: 3px;
		padding: 1px 2px;
		color: #666c55;
		border-radius: 3px;
	}
	.course .current {
		background: #e2d197;
	}
	.feedback {
		margin: 3px 0 9px;
		line-height: 1.35;
		font-size: 0.82rem;
	}
	.feedback[data-error]:not([data-error='']) {
		color: #823f2b;
		font-weight: 650;
	}
	.controls {
		gap: 6px;
		flex-wrap: wrap;
	}
	.pilot button,
	.receipt button {
		min-height: 44px;
		justify-content: center;
		gap: 6px;
		padding: 7px 10px;
		border: 1px solid #9ca58a;
		border-radius: 8px;
		background: #f9f3df;
		color: #234d44;
		font: 700 0.82rem/1.15 var(--font-body, system-ui);
		cursor: pointer;
		touch-action: manipulation;
	}
	.pilot .launch {
		background: #204d48;
		color: #fff0c9;
		border-color: #214a43;
	}
	.launch span {
		font-size: 1.1rem;
	}
	button:disabled {
		cursor: default;
		opacity: 0.58;
	}
	.pilot button.hinted {
		outline: 2px dashed #4d6c4d;
		outline-offset: 1px;
	}
	button:focus-visible,
	summary:focus-visible,
	h4:focus-visible,
	h3:focus-visible {
		outline: 3px solid #236773;
		outline-offset: 2px;
	}
	.receipt {
		align-items: flex-start;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 13px;
		padding: 12px;
		border-radius: 10px;
		border: 1px solid #b7c4a6;
		background: #e0e9d4;
	}
	.receipt > div {
		min-width: 130px;
		flex: 1;
	}
	.receipt h4,
	.receipt p {
		margin: 0;
	}
	.receipt h4 {
		font: 600 1.12rem/1.2 var(--font-display, Georgia);
	}
	.receipt p {
		margin-top: 3px;
		font-size: 0.84rem;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
