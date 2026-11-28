<script lang="ts">
	import { waterCodeText } from '#lib/i18n/water-code';
	import { formatMessage } from '#lib/i18n/index';
	import {
		balancedSupply,
		pressureTest,
		pumpSchedule,
		waterBoard,
		waterPorts
	} from '#lib/learning/water-code';
	import type { PuzzleProps } from '#lib/learning/field-puzzles';
	let { locale, labels, level, round, solved, finish }: PuzzleProps = $props();
	const id = $props.id();
	const ends = [
		[50, 0],
		[100, 50],
		[50, 100],
		[0, 50]
	];
	let t = $derived(waterCodeText[locale]);
	let board = $derived(waterBoard(level, round));
	let schedule = $derived(pumpSchedule(round));
	let rotations = $state<number[]>([]);
	let turns = $derived(board.tiles.map((tile, i) => tile.initial + (rotations[i] ?? 0)));
	let report = $state<ReturnType<typeof pressureTest> | null>(null);
	let second = $state(0),
		third = $state(0);
	let message = $state<'leak' | 'dry' | 'valves' | ''>('');

	function rotate(cell: number) {
		if (solved) return;
		rotations[cell] = (rotations[cell] ?? 0) + 1;
		report = null;
		message = '';
	}
	function valve(bed: number, value: number) {
		if (bed === 2) {
			second = value;
			third = Math.min(third, schedule.total - second);
		} else third = value;
		message = '';
	}
	function test() {
		if (solved) return;
		report = pressureTest(board, turns);
		if (report.leaks.size) message = 'leak';
		else if (!report.solved) message = 'dry';
		else if (level === 2 && !balancedSupply(schedule, second, third)) message = 'valves';
		else {
			message = '';
			finish();
		}
	}
	function location(cell: number) {
		return (
			labels.row +
			' ' +
			(Math.floor(cell / board.width) + 1) +
			', ' +
			labels.column +
			' ' +
			(1 + (cell % board.width))
		);
	}
</script>

<div class="irrigation" data-irrigation={level}>
	<div class="key">
		<span><i class="spring" aria-hidden="true">◆</i> {t.pump}</span><span>
			<i aria-hidden="true">✿</i>
			{t.bed}
		</span>
	</div>
	<div class="pipes" style:--columns={board.width}>
		{#each board.tiles as tile, cell (cell)}
			{@const wet = report?.seen.has(cell)}
			{@const leak = report?.leaks.has(cell)}
			{@const bed = board.beds.indexOf(cell) + 1}
			{#snippet pipeArt()}
				<svg viewBox="0 0 100 100" aria-hidden="true">
					<g class="conduit" style:transform={'rotate(' + turns[cell] * 90 + 'deg)'}>
						{#each ['jacket', 'bore'] as layer (layer)}
							<g class={layer}>
								{#each tile.ports as side (side)}<path
										d={'M50 50L' + ends[side].join(' ')}
									/>{/each}
							</g>
						{/each}
					</g>
					{#if tile.kind === 'inlet'}
						<circle cx="50" cy="50" r="23" fill="#195561" stroke="#99e1da" stroke-width="3" />
						<path d="M50 35q-13 16-10 21 3 8 13 6 13-4-3-27" fill="#96eeeb" />
					{:else if bed}
						<circle cx="52" cy="48" r="26" fill="#4c6141" stroke="#f1ca77" stroke-width="3" />
						<text
							x="52"
							y="59"
							text-anchor="middle"
							fill="#fff0b1"
							font-size="32"
							font-weight="800"
						>
							{bed}
						</text>
					{/if}
				</svg>
			{/snippet}
			{#if tile.kind === 'pipe'}
				<button
					type="button"
					class="tile"
					class:wet
					class:leak
					disabled={solved}
					data-network-cell={cell}
					aria-label={labels.pipe +
						' · ' +
						location(cell) +
						'. ' +
						labels.open +
						': ' +
						waterPorts(tile, turns[cell])
							.map((dir) => labels.directions[dir])
							.join(', ') +
						(leak ? '. ' + t.trace : '')}
					onclick={() => rotate(cell)}
				>
					{@render pipeArt()}{#if leak}<i aria-hidden="true">!</i>{/if}
				</button>
			{:else if tile.kind === 'stone'}
				<span class="stone" aria-hidden="true"></span>
			{:else}
				<div
					class="tile fixed"
					class:wet
					class:leak
					role="img"
					aria-label={(bed ? t.bed + ' ' + bed : t.pump) +
						' · ' +
						location(cell) +
						(leak ? '. ' + t.trace : '')}
				>
					{@render pipeArt()}{#if leak}<i aria-hidden="true">!</i>{/if}
				</div>
			{/if}
		{/each}
	</div>
	{#if level === 2}
		<div class="valves">
			<p>{formatMessage(t.schedule, schedule)}</p>
			<div class="readings" aria-label={t.flow}>
				<span>{t.bed} 1</span><b>
					{schedule.total - second - third}
					{locale === 'ru' ? 'л/мин' : 'L/min'}
				</b>
			</div>
			{#each [2, 3] as bed (bed)}
				<label for={id + '-v' + bed}>
					<span>{t.bed} {bed}</span><b>
						{bed === 2 ? second : third}
						{locale === 'ru' ? 'л/мин' : 'L/min'}
					</b>
				</label>
				<input
					type="range"
					id={id + '-v' + bed}
					data-valve={bed}
					min="0"
					max={bed === 2 ? schedule.total : schedule.total - second}
					step="1"
					value={bed === 2 ? second : third}
					disabled={solved}
					oninput={(e) => valve(bed, e.currentTarget.valueAsNumber)}
				/>
			{/each}
		</div>
	{/if}
	<div class="pump-controls">
		<span aria-live="polite">
			{report ? t.wet + ' ' + report.wetBeds + '/' + board.beds.length : ''}
		</span><button
			type="button"
			class="field-action"
			data-test-water
			disabled={solved}
			onclick={test}
		>
			{t.test}
		</button>
	</div>
</div>
<p class="field-feedback" role="status">{message ? t[message] : ''}</p>

<style>
	.irrigation {
		background: linear-gradient(155deg, #2b534d, #173438 78%);
		padding: clamp(9px, 3%, 18px);
		border-radius: 15px;
		color: #fff0cc;
	}
	.key,
	.pump-controls,
	.valves label,
	.readings {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		flex-wrap: wrap;
	}
	.key,
	.pump-controls,
	.valves {
		max-width: 360px;
		margin: auto;
	}
	.key {
		justify-content: center;
		gap: 1.2rem;
		margin-bottom: 0.6rem;
		font-size: 0.85rem;
	}
	.key i {
		color: #f0ca82;
		font-style: normal;
	}
	.key .spring {
		color: #8de2d6;
	}
	.pipes {
		display: grid;
		grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
		max-width: 360px;
		margin: auto;
		gap: 3px;
	}
	.tile,
	.stone {
		min-width: 0;
		aspect-ratio: 1;
		position: relative;
		border-radius: 7px;
		overflow: hidden;
		display: grid;
		place-items: center;
	}
	.tile {
		padding: 0;
		border: 1px solid #829889;
		background: linear-gradient(135deg, #41645a, #334f49);
	}
	.fixed {
		background: #234a47;
		border-color: #506e64;
	}
	.stone {
		background:
			radial-gradient(ellipse at 57% 53%, #506554 0 12%, transparent 15%),
			radial-gradient(ellipse at 42% 60%, #65765f 0 13%, transparent 16%), #2d4b42;
	}
	.tile svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.conduit {
		transform-origin: 50% 50%;
	}
	.jacket,
	.bore {
		stroke-linecap: round;
		fill: none;
	}
	.jacket {
		stroke: #b5a884;
		stroke-width: 26;
	}
	.bore {
		stroke: #485c55;
		stroke-width: 13;
	}
	.wet .bore {
		stroke: #76dcd7;
	}
	.leak {
		border-color: #ffc389;
	}
	.tile i {
		position: absolute;
		right: 2px;
		top: 2px;
		color: #292522;
		background: #ffd098;
		border-radius: 50%;
		width: 16px;
		height: 16px;
		font: bold 12px/16px sans-serif;
		text-align: center;
	}
	.valves {
		margin-top: 0.75rem;
		padding: 0.65rem 0.8rem;
		background: #173739;
		border-radius: 7px;
	}
	.valves p {
		margin: 0 0 0.5rem;
		color: #fff2d1;
		font-size: 0.88rem;
		line-height: 1.45;
	}
	.valves label,
	.readings,
	.pump-controls span {
		font-size: 0.82rem;
	}
	.readings {
		margin-bottom: 0.4rem;
	}
	.valves input {
		display: block;
		width: 100%;
		height: 28px;
		accent-color: #e5bd74;
	}
	.pump-controls {
		margin-top: 0.75rem;
		justify-content: center;
	}
	@media (prefers-reduced-motion: no-preference) {
		.conduit {
			transition: transform 0.18s ease-out;
		}
		.bore {
			transition: stroke 0.22s;
		}
	}
</style>
