<script lang="ts">
	import { asset } from '$app/paths';
	import { onMount, tick } from 'svelte';
	import { describeSignalClue, signalText } from '#lib/i18n/signal-workshop';
	import { formatMessage } from '#lib/i18n/index';
	import { openSignalDraft } from '#lib/learning/signal-draft';
	import { checkSignal, signalBlueprint, type Signal } from '#lib/learning/signal-workshop';
	import type { AgeBand, Locale } from '#lib/types';
	import Icon from './Icon.svelte';

	let {
		locale,
		ageBand,
		heroId,
		initialRound,
		oncomplete,
		onrestart
	}: {
		locale: Locale;
		ageBand: AgeBand;
		heroId?: string;
		initialRound: number;
		oncomplete: (round: number) => void;
		onrestart: () => void;
	} = $props();

	let replayCount = $state(0);
	let round = $derived(initialRound + replayCount);
	let blueprint = $derived(signalBlueprint(ageBand, round));
	let board = $state<(Signal | null)[]>([]);
	let active = $state(0);
	let resumed = $state(false);
	let draft: ReturnType<typeof openSignalDraft>;
	let result = $state<ReturnType<typeof checkSignal>>();
	let replayButton = $state<HTMLButtonElement>();
	let boardStart: HTMLButtonElement;
	let t = $derived(signalText[locale]);
	let slots = $derived(Array.from({ length: blueprint.slots }, (_, index) => board[index] ?? null));
	let complete = $derived(result?.status === 'ready');
	let missed = $derived(result?.status === 'retry' ? result.missed : -1);
	const icons: Record<Signal, string> = { wave: 'wave', leaf: 'leaf', sun: 'sun' };

	onMount(() => {
		draft = openSignalDraft(heroId, ageBand);
		const saved = draft.read();
		if (!saved) return;
		replayCount = saved.round - initialRound;
		board = saved.slots;
		const empty = board.indexOf(null);
		active = empty < 0 ? 0 : empty;
		resumed = board.some(Boolean);
	});

	function place(signal: Signal) {
		const next = [...slots];
		next[active] = signal;
		board = next;
		draft?.save({ round, slots: next });
		resumed = false;
		const empty = next.indexOf(null);
		if (empty !== -1) active = empty;
		result = undefined;
	}

	async function check() {
		const tested = checkSignal(blueprint, slots);
		result = tested;
		if (tested.status === 'ready') {
			draft?.save({ round: round + 1, slots: [] });
			oncomplete(round);
			await tick();
			replayButton?.focus();
		}
	}

	function registerFirst(button: HTMLButtonElement, index: number) {
		if (index === 0) boardStart = button;
	}

	function clear() {
		draft?.save({ round, slots: [] });
		resumed = false;
		board = [];
		active = 0;
		result = undefined;
	}

	async function replay() {
		replayCount += 1;
		clear();
		onrestart();
		await tick();
		boardStart?.focus();
	}
</script>

<section class="signal-game" data-signal-game data-round={round} aria-label={t.title}>
	{#if complete}
		<div class="finished">
			<img src={asset('world/signal-maker.webp')} width="240" height="240" alt="" />
			<div>
				<h2>{t.award}</h2>
				<p>{t.done}</p>
				<button type="button" class="action" onclick={replay} bind:this={replayButton}>
					{t.replay}<Icon name="arrow" size={18} />
				</button>
			</div>
		</div>
	{:else}
		<header class="blueprint">
			<h2>{t.clues}</h2>
			{#if ageBand === '4-6'}<p>{t.pattern}</p>{/if}
			<ol class:pattern={ageBand === '4-6'}>
				{#each blueprint.clues as clue, index (index)}
					<li class:missed={index === missed}>
						{#if ageBand === '4-6' && clue.kind === 'slot'}
							<span class="block" data-symbol={clue.signal}>
								<Icon name={icons[clue.signal]} />
							</span>
							<span class="sr-only">{describeSignalClue(t, clue)}</span>
						{:else}
							{describeSignalClue(t, clue)}
						{/if}
					</li>
				{/each}
			</ol>
		</header>

		<div class="bench">
			<div class="board-title">
				<h3>{t.board}</h3>
				<span aria-live="polite">
					{formatMessage(t.tally, {
						filled: slots.filter(Boolean).length,
						total: slots.length
					})}
				</span>
			</div>
			<p>{resumed ? t.resumed : t.pick}</p>
			<div class="slots" style:--slot-count={slots.length} role="group" aria-label={t.board}>
				{#each slots as signal, index (index)}
					<button
						type="button"
						use:registerFirst={index}
						class="socket"
						data-signal-slot={index}
						data-placed={signal ?? undefined}
						aria-label={formatMessage(t.slot, {
							slot: index + 1,
							signal: signal ? t[signal] : t.empty
						})}
						aria-pressed={active === index}
						onclick={() => (active = index)}
					>
						{#if signal}
							<span class="block" data-symbol={signal}><Icon name={icons[signal]} /></span>
						{:else}<span aria-hidden="true">{index + 1}</span>{/if}
					</button>
				{/each}
			</div>
			<div class="tray" role="group" aria-label={t.tray}>
				{#each blueprint.tray as signal (signal)}
					<button type="button" data-signal-block={signal} onclick={() => place(signal)}>
						<span class="block" data-symbol={signal}><Icon name={icons[signal]} /></span>
						{t[signal]}
					</button>
				{/each}
			</div>
			<p class="feedback" aria-live="polite" data-signal-feedback={result?.status}>
				{#if result?.status === 'incomplete'}
					{t.incomplete}
				{:else if missed >= 0}
					{formatMessage(t.retry, { clue: describeSignalClue(t, blueprint.clues[missed]) })}
				{/if}
			</p>
			<div class="actions">
				<button type="button" class="action" data-signal-check onclick={check}>
					{t.check}<Icon name="arrow" size={18} />
				</button>
				<button type="button" class="reset" disabled={!slots.some(Boolean)} onclick={clear}>
					{t.clear}
				</button>
			</div>
		</div>
	{/if}
</section>

<style>
	.signal-game {
		background: var(--play-cream);
		color: var(--play-ink);
		border: 1px solid #d5c9b4;
		border-radius: 20px;
		overflow: hidden;
		font-family: var(--font-play-body);
	}
	h2,
	h3 {
		font-family: var(--font-play-display);
		font-weight: 800;
		letter-spacing: -0.02em;
	}
	h2 {
		font-size: clamp(1.45rem, 3.6vw, 2.4rem);
	}
	.blueprint,
	.bench,
	.finished {
		padding: clamp(12px, 3vw, 26px);
	}
	.blueprint {
		background: #e8f1f8;
		border-bottom: 1px solid #cedeea;
	}
	.blueprint ol {
		margin: 8px 0 0;
		padding-inline-start: 1.5em;
	}
	.blueprint li {
		padding: 3px 4px;
		line-height: 1.4;
	}
	.blueprint li.missed {
		color: #892b23;
		background: #fae3d7;
		border-radius: 6px;
	}
	.blueprint ol.pattern {
		display: flex;
		padding: 0;
		gap: 5px;
		list-style: none;
	}
	.pattern li.missed {
		outline: 2px solid #892b23;
	}
	.board-title,
	.actions,
	.tray {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
	}
	.board-title {
		justify-content: space-between;
	}
	.board-title span,
	.bench p,
	.blueprint p {
		font-size: 0.9rem;
	}
	.bench p,
	.blueprint p {
		color: var(--play-muted);
		line-height: 1.45;
	}
	.slots {
		display: grid;
		grid-template-columns: repeat(var(--slot-count), minmax(0, 1fr));
		gap: clamp(3px, 1.1vw, 10px);
		max-width: 430px;
		margin-block: 10px 12px;
	}
	.socket {
		padding: 2px;
		border: 1px dashed #7e8da1;
		background: #fffdf7;
		color: var(--play-ink);
		border-radius: 12px;
		min-width: 0;
		min-height: 46px;
		display: grid;
		place-items: center;
	}
	.socket[aria-pressed='true'] {
		border: 2px solid var(--play-ink);
		background: #e8f1f8;
	}
	.block {
		display: inline-grid;
		place-items: center;
		width: 37px;
		height: 37px;
		border-radius: 9px;
		color: var(--play-ink);
	}
	.block[data-symbol='wave'] {
		background: var(--play-sky);
		color: #101927;
	}
	.block[data-symbol='leaf'] {
		background: var(--play-mint);
	}
	.block[data-symbol='sun'] {
		background: var(--play-sunflower);
	}
	.tray {
		align-items: stretch;
	}
	.tray button {
		flex: 1 1 75px;
		max-width: 146px;
		min-height: 62px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 5px;
		padding: 5px;
		border: 1px solid #9aabbb;
		background: #fffdf7;
		color: var(--play-ink);
		border-radius: 12px;
		font-size: 0.84rem;
	}
	.tray button:hover,
	.reset:hover {
		background: #edf4fa;
	}
	.bench .feedback {
		min-height: 1.5em;
		margin: 8px 0 6px;
		color: #892b23;
	}
	.action,
	.reset {
		border-radius: 999px;
		min-height: 44px;
		padding: 7px 14px;
		font-size: 0.88rem;
	}
	.action {
		background: var(--play-ink);
		color: white;
		border: 1px solid var(--play-ink);
		display: inline-flex;
		gap: 7px;
		align-items: center;
	}
	.action:hover {
		background: #34445f;
	}
	.reset {
		background: transparent;
		color: var(--play-ink);
		border: 1px solid #9aabbb;
	}
	button:focus-visible {
		outline: 3px solid var(--play-ink);
		outline-offset: 3px;
	}
	.finished {
		display: grid;
		grid-template-columns: minmax(64px, 108px) minmax(0, 1fr);
		align-items: center;
		gap: 14px;
	}
	.finished img {
		width: 100%;
		height: auto;
		border-radius: 24%;
	}
	.finished p {
		margin: 5px 0 12px;
		line-height: 1.5;
	}
</style>
