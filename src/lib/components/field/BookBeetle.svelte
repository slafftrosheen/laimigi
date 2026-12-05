<script lang="ts">
	import { onDestroy } from 'svelte';
	import Icon from '#lib/components/Icon.svelte';
	import ArchiveBeetle from './ArchiveBeetle.svelte';
	import { libraryBoard, moveBeetle, steps, type PuzzleProps } from '#lib/learning/field-puzzles';
	let { locale, labels, level, round, solved, finish }: PuzzleProps = $props();
	let board = $derived(libraryBoard(level, round));
	let program = $state<number[]>([]);
	let cursor = $state<number | null>(null);
	let index = $state(0);
	let running = $state(false);
	let message = $state<'blocked' | 'short' | 'running' | 'full' | ''>('');
	let timeout: ReturnType<typeof setTimeout> | undefined;
	onDestroy(() => clearTimeout(timeout));

	function edit(next: number[]) {
		if (running || solved) return;
		if (next.length > 16) {
			message = 'full';
			return;
		}
		program = next;
		cursor = null;
		index = 0;
		message = '';
	}
	function run() {
		if (running || solved || !program.length) return;
		running = true;
		index = 0;
		cursor = board.start;
		message = 'running';
		advance();
	}
	function advance() {
		if (index === program.length) {
			running = false;
			if (cursor === board.goal) {
				message = '';
				finish();
			} else message = 'short';
			return;
		}
		const next = moveBeetle(board, cursor ?? board.start, program[index]);
		if (next === null) {
			message = 'blocked';
			running = false;
			return;
		}
		cursor = next;
		index++;
		timeout = setTimeout(advance, 190);
	}
</script>

{#if level > 0}
	<ArchiveBeetle {locale} {labels} {level} {round} {solved} {finish} />
{:else}
	<div class="beetle-room">
		<div class="shelf-grid" style:--columns={board.width}>
			{#each Array(board.width * board.height).keys() as cell (cell)}
				{@const isBeetle = cell === (cursor ?? board.start)}
				{@const object = isBeetle
					? labels.beetle
					: cell === board.goal
						? labels.book
						: board.shelves.includes(cell)
							? labels.shelf
							: ''}
				<div
					class="cell"
					class:shelf={board.shelves.includes(cell)}
					class:goal={cell === board.goal}
					role="img"
					aria-label={labels.row +
						' ' +
						(Math.floor(cell / board.width) + 1) +
						', ' +
						labels.column +
						' ' +
						((cell % board.width) + 1) +
						(object ? ' · ' + object : '')}
				>
					{#if isBeetle}
						<svg viewBox="0 0 42 42" class="bug" aria-hidden="true">
							<path
								d="m13 11-3-6m19 5 4-5M10 19l-5-3m5 9-6 1m9 6-5 5m23-18 5-3m-5 9 6 1m-9 6 5 5"
								stroke="#d2efac"
								stroke-width="2.6"
								fill="none"
								stroke-linecap="round"
							/>
							<ellipse cx="21" cy="15" rx="8" ry="7" fill="#e9c684" /><ellipse
								cx="21"
								cy="25"
								rx="12"
								ry="11"
								fill="#99d7a9"
							/><path d="M21 15v21" stroke="#356c5c" stroke-width="2.5" /><g fill="#356c5c">
								<circle cx="15" cy="21" r="2.2" /><circle cx="27" cy="27" r="2.2" />
							</g>
						</svg>
					{:else if cell === board.goal}<Icon name="library" size={26} />
					{:else if board.shelves.includes(cell)}<span class="spines" aria-hidden="true"></span>
					{:else}<span class="floor-dot" aria-hidden="true"></span>{/if}
				</div>
			{/each}
		</div>
		<div class="controller">
			<div class="directions">
				{#each steps as arrow, d (d)}<button
						type="button"
						class="field-key"
						aria-label={labels.directions[d]}
						disabled={solved || running}
						onclick={() => edit([...program, d])}
					>
						{arrow}
					</button>{/each}
			</div>
			<div class="tape" role="group" aria-label={labels.program}>
				{#each program as d, i (i)}<span
						class:executed={i < index}
						role="img"
						aria-label={i + 1 + ' · ' + labels.directions[d]}
					>
						{steps[d]}
					</span>{:else}<span class="ghost">···</span>{/each}
			</div>
			<div class="command-row">
				<button
					type="button"
					class="field-action"
					disabled={solved || running || !program.length}
					onclick={run}
				>
					▷ {labels.run}
				</button>
				<button
					type="button"
					class="field-action quiet"
					disabled={solved || running || !program.length}
					onclick={() => edit(program.slice(0, -1))}
				>
					{labels.undo}
				</button>
				<button
					type="button"
					class="field-action quiet"
					disabled={solved || running || !program.length}
					onclick={() => edit([])}
				>
					{labels.clear}
				</button>
			</div>
		</div>
	</div>
	<p class="field-feedback" role="status">{message ? labels[message] : ''}</p>
{/if}

<style>
	.beetle-room {
		background: linear-gradient(145deg, #34314c, #212c42);
		border-radius: 15px;
		padding: 14px;
	}
	.shelf-grid {
		display: grid;
		grid-template-columns: repeat(var(--columns), 1fr);
		gap: 3px;
		max-width: 300px;
		margin: auto;
	}
	.cell {
		min-width: 0;
		aspect-ratio: 1.55;
		background: #48516a;
		border-radius: 5px;
		display: grid;
		place-items: center;
		color: #fff2be;
	}
	.cell.goal {
		background: #786446;
		outline: 1px dashed #f6d597;
		outline-offset: -3px;
	}
	.bug {
		width: 65%;
		height: 90%;
	}
	.shelf {
		background: #5a413a;
		padding: 4px 11%;
	}
	.spines {
		width: 100%;
		height: 70%;
		background: repeating-linear-gradient(
			80deg,
			#c69e67 0 4px,
			#765b4c 4px 7px,
			#97a79b 7px 11px,
			#806761 11px 14px
		);
		border-bottom: 3px solid #c69e67;
	}
	.floor-dot {
		width: 3px;
		height: 3px;
		border-radius: 100%;
		background: #8391a4;
	}
	.directions,
	.command-row {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 6px;
	}
	.directions {
		margin-top: 12px;
	}
	.directions button {
		font-size: 1.2rem;
	}
	.tape {
		min-height: 33px;
		margin: 8px 0;
		display: flex;
		flex-wrap: wrap;
		gap: 2px;
		align-items: center;
		justify-content: center;
		color: #ffefc7;
		font-weight: 700;
	}
	.tape span {
		border-radius: 3px;
		padding: 0 3px;
	}
	.tape .executed {
		background: #b2d6b2;
		color: #253d36;
	}
	.ghost {
		opacity: 0.5;
	}
</style>
