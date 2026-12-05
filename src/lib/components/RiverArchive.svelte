<script lang="ts">
	import { asset } from '$app/paths';
	import { onMount, tick } from 'svelte';
	import { formatMessage } from '#lib/i18n/index';
	import { archiveText } from '#lib/i18n/river-archive';
	import {
		archiveFootprint,
		archiveMap,
		openArchiveDraft,
		rotateArchivePiece,
		tryArchivePlacement,
		type ArchivePieceId,
		type ArchivePlacement
	} from '#lib/learning/river-archive';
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

	let offset = $state(0);
	let round = $derived(initialRound + offset);
	let map = $derived(archiveMap(ageBand, round));
	let t = $derived(archiveText[locale]);
	let selected = $state<ArchivePieceId>('leaf');
	let turns = $state(0);
	let placements = $state<ArchivePlacement[]>([]);
	let occupied = $derived(
		new Map(
			placements.flatMap((item) =>
				archiveFootprint(map, item).map((cell) => [cell, item.piece] as const)
			)
		)
	);
	let selectedPlacement = $derived(placements.find(({ piece }) => piece === selected));
	let activeCell = $state<number | null>(null);
	let pointerCell = $state<number | null>(null);
	let focusCell = $state<number | null>(null);
	let preview = $derived.by(() => {
		const anchor = pointerCell ?? focusCell;
		if (anchor === null) return [];
		const placement = { piece: selected, anchor, turns };
		return tryArchivePlacement(map, placements, placement).issue
			? []
			: archiveFootprint(map, placement);
	});
	let boardElement = $state<HTMLDivElement>();
	let nextButton = $state<HTMLButtonElement>();
	let complete = $state(false);
	let restored = $state(false);
	let issue = $state<'edge' | 'overlap' | 'mark'>();
	let draft: ReturnType<typeof openArchiveDraft>;
	let firstCell = $derived(map.cells.findIndex(({ hole }) => !hole));

	onMount(() => {
		draft = openArchiveDraft(heroId, ageBand);
		const saved = draft.read();
		if (!saved) return;
		offset = saved.round - initialRound;
		placements = saved.placements;
		selected = nextPiece() ?? 'leaf';
		restored = placements.length > 0;
	});

	function nextPiece() {
		return map.pieces.find(({ id }) => !placements.some(({ piece }) => piece === id))?.id;
	}

	function select(piece: ArchivePieceId) {
		selected = piece;
		turns = placements.find((item) => item.piece === piece)?.turns ?? 0;
		issue = undefined;
	}

	function turn() {
		turns = (turns + 1) % 4;
		issue = undefined;
	}

	function put(anchor: number) {
		const result = tryArchivePlacement(map, placements, { piece: selected, anchor, turns });
		issue = result.issue;
		if (result.issue) return;
		placements = result.placements;
		restored = false;
		draft?.write(round, placements);
		select(nextPiece() ?? selected);
	}

	function lift() {
		placements = placements.filter(({ piece }) => piece !== selected);
		issue = undefined;
		restored = false;
		draft?.write(round, placements);
	}

	async function file() {
		if (complete || placements.length !== map.pieces.length) return;
		complete = true;
		draft?.write(round + 1, []);
		oncomplete(round);
		await tick();
		nextButton?.focus();
	}

	async function replay() {
		offset += 1;
		placements = [];
		complete = false;
		restored = false;
		activeCell = null;
		focusCell = null;
		pointerCell = null;
		select('leaf');
		onrestart();
		await tick();
		boardElement?.querySelector<HTMLButtonElement>(`[data-archive-cell="${firstCell}"]`)?.focus();
	}

	function moveFocus(event: KeyboardEvent, cell: number) {
		const steps: Record<string, readonly [number, number]> = {
			ArrowUp: [-1, 0],
			ArrowDown: [1, 0],
			ArrowLeft: [0, -1],
			ArrowRight: [0, 1]
		};
		const step = steps[event.key];
		if (!step) return;
		event.preventDefault();
		const [y, x] = step;
		let row = Math.floor(cell / map.columns) + y;
		let column = (cell % map.columns) + x;
		while (
			row >= 0 &&
			row * map.columns < map.cells.length &&
			column >= 0 &&
			column < map.columns
		) {
			const index = row * map.columns + column;
			if (!map.cells[index].hole) {
				boardElement?.querySelector<HTMLButtonElement>(`[data-archive-cell="${index}"]`)?.focus();
				return;
			}
			row += y;
			column += x;
		}
	}
</script>

<section class="archive-game" data-archive-game data-round={round} aria-label={t.title}>
	{#if complete}
		<div class="filed">
			<img src={asset('world/cartographer.webp')} width="240" height="240" alt="" />
			<div>
				<h2>{t.filed}</h2>
				<p>{t.done}</p>
				<button type="button" class="primary" onclick={replay} bind:this={nextButton}>
					{t.replay}<Icon name="arrow" size={18} />
				</button>
			</div>
		</div>
	{:else}
		<header>
			<h2>{t.board}</h2>
			<p>{map.guided ? t.guide : ageBand === '10-12' ? t.anchorGuide : t.rotateGuide}</p>
		</header>

		<div class="worktable">
			<div class="sheet">
				<div
					class="map"
					role="group"
					aria-label={t.board}
					style:--columns={map.columns}
					bind:this={boardElement}
				>
					{#each map.cells as { hole, mark }, cell (cell)}
						{@const covered = occupied.get(cell)}
						{@const candidate = preview.includes(cell)}
						{@const symbol = covered ?? mark}
						{#if hole}
							<span class="hole" aria-hidden="true"></span>
						{:else}
							<button
								type="button"
								class="cell"
								class:marked={!!mark}
								class:candidate
								data-archive-cell={cell}
								data-covered={covered}
								data-piece={symbol}
								tabindex={cell === (activeCell ?? firstCell) ? 0 : -1}
								aria-label={formatMessage(t.cell, {
									row: Math.floor(cell / map.columns) + 1,
									column: (cell % map.columns) + 1
								}) +
									(covered
										? ' · ' + formatMessage(t.occupied, { piece: t.pieceNames[covered] })
										: mark
											? ' · ' + formatMessage(t.hint, { piece: t.pieceNames[mark] })
											: '')}
								onclick={() => put(cell)}
								onpointerenter={(event) => {
									if (event.pointerType === 'mouse') pointerCell = cell;
								}}
								onpointerleave={() => (pointerCell = null)}
								onfocus={() => {
									activeCell = cell;
									focusCell = cell;
								}}
								onblur={() => (focusCell = null)}
								onkeydown={(event) => moveFocus(event, cell)}
							>
								{#if symbol}<Icon name={symbol} size={22} />{/if}
							</button>
						{/if}
					{/each}
				</div>
				<p class="notice-line" aria-live="polite">
					{#if issue}
						{t[issue]}
					{:else if restored}
						{t.resumed}
					{:else}
						{formatMessage(t.progress, { count: placements.length, total: map.pieces.length })}
					{/if}
				</p>
			</div>

			<div class="tools">
				<div class="tray-heading">
					<h3>{t.pieces}</h3>
					{#if map.rotatable}
						<button type="button" class="tool" onclick={turn}>{t.rotate}</button>
					{/if}
				</div>
				<div class="tray" role="group" aria-label={t.pieces}>
					{#each map.pieces as piece (piece.id)}
						{@const positioned = placements.find(({ piece: placed }) => placed === piece.id)}
						{@const shape = rotateArchivePiece(
							piece.shape,
							selected === piece.id ? turns : (positioned?.turns ?? 0)
						)}
						<button
							type="button"
							class="piece"
							data-archive-piece={piece.id}
							data-turns={selected === piece.id ? turns : undefined}
							data-piece={piece.id}
							aria-pressed={selected === piece.id}
							onclick={() => select(piece.id)}
						>
							<span class="tile-preview" aria-hidden="true">
								{#each shape as [row, column] (row + '/' + column)}
									<i style:grid-row={row + 1} style:grid-column={column + 1}></i>
								{/each}
							</span>
							<span>
								<Icon name={piece.id} size={14} />{t.pieceNames[piece.id]}
								{#if positioned}<Icon name="check" size={12} />{/if}
							</span>
						</button>
					{/each}
				</div>
				<div class="actions">
					{#if selectedPlacement}
						<button type="button" class="tool" onclick={lift}>{t.lift}</button>
					{/if}
				</div>
				<button
					type="button"
					class="primary"
					disabled={placements.length !== map.pieces.length}
					onclick={file}
				>
					{t.file}<Icon name="check" size={18} />
				</button>
			</div>
		</div>
	{/if}
</section>

<style>
	.archive-game {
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
	p {
		margin: 4px 0 0;
		font-size: 0.9rem;
		line-height: 1.45;
	}
	header,
	.filed {
		padding: clamp(13px, 3vw, 23px);
		background: #e8f1f8;
	}
	.worktable {
		display: grid;
		grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr);
		gap: clamp(12px, 3vw, 26px);
		padding: clamp(9px, 2.5vw, 20px);
	}
	.sheet {
		align-self: start;
		padding: clamp(8px, 2vw, 14px);
		border-radius: 13px;
		border: 1px solid #d8c6a9;
		background: #f3e7d2;
	}
	.map {
		display: grid;
		grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
		gap: clamp(3px, 1vw, 7px);
		max-width: 325px;
		margin-inline: auto;
	}
	.cell,
	.hole {
		min-width: 0;
		aspect-ratio: 1;
		border-radius: 8px;
	}
	.cell {
		display: grid;
		place-items: center;
		padding: 0;
		border: 1px dashed #8c938f;
		background: #fffcf3;
		color: var(--play-ink);
	}
	.cell.marked {
		background: color-mix(in srgb, var(--tile) 27%, #fffcf3);
		border-color: var(--tile-ink);
	}
	.cell[data-covered] {
		background: var(--tile);
		border: 1px solid var(--tile-ink);
	}
	.cell.candidate {
		box-shadow: inset 0 0 0 1px #26699a;
	}
	.notice-line {
		min-height: 2.6em;
		color: var(--play-ink);
	}
	[data-piece='leaf'] {
		--tile: #9cddc7;
		--tile-ink: #28715b;
	}
	[data-piece='wave'] {
		--tile: #a9d2f3;
		--tile-ink: #2e6492;
	}
	[data-piece='sun'] {
		--tile: #f6d271;
		--tile-ink: #8a5c1f;
	}
	[data-piece='compass'] {
		--tile: #eab3a4;
		--tile-ink: #9a4632;
	}
	[data-piece='spark'] {
		--tile: #d7c6ec;
		--tile-ink: #75548d;
	}
	.tray-heading {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 5px 9px;
	}
	.tray,
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 7px;
		margin-block: 7px 10px;
	}
	.piece {
		display: grid;
		justify-items: center;
		gap: 4px;
		padding: 6px;
		min-width: 67px;
		min-height: 52px;
		border: 1px solid #b1aa9b;
		border-radius: 10px;
		background: #fffdf6;
		color: var(--play-ink);
		font-size: 0.75rem;
	}
	.piece[aria-pressed='true'] {
		border-color: var(--tile-ink);
		box-shadow: inset 0 0 0 1px var(--tile-ink);
		background: #f0f6fc;
	}
	.piece > span:last-child {
		display: flex;
		align-items: center;
		gap: 3px;
	}
	.tile-preview {
		display: grid;
		align-self: center;
		grid-auto-columns: 9px;
		grid-auto-rows: 9px;
		gap: 1px;
		min-height: 19px;
	}
	.tile-preview i {
		border-radius: 2px;
		background: var(--tile);
		border: 1px solid var(--tile-ink);
	}
	.piece[aria-pressed='true'] .tile-preview i:first-child {
		background: var(--tile-ink);
	}
	.primary,
	.tool {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		min-height: 44px;
		padding: 6px 12px;
		border: 1px solid var(--play-ink);
		border-radius: 999px;
		background: transparent;
		color: var(--play-ink);
		font: inherit;
		font-size: 0.85rem;
	}
	.primary {
		background: var(--play-ink);
		color: white;
	}
	button:focus-visible {
		outline: 3px solid #26699a;
		outline-offset: 2px;
	}
	.filed {
		display: flex;
		align-items: center;
		gap: 15px;
	}
	.filed img {
		width: clamp(64px, 13vw, 104px);
		height: auto;
		border-radius: 18%;
	}
	.filed p {
		margin-bottom: 12px;
	}
	@media (max-width: 595px) {
		.worktable {
			grid-template-columns: minmax(0, 1fr);
			gap: 8px;
		}
	}
</style>
