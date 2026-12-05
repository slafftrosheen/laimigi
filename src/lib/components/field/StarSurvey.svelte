<script lang="ts">
	import { skyPatternLabels } from '#lib/i18n/sky-patterns';
	import { skyChart, skyColumns, skyCoordinate, skyBearing } from '#lib/learning/sky-patterns';
	import type { PuzzleProps } from '#lib/learning/field-puzzles';

	let { locale, level, round, solved, finish }: Omit<PuzzleProps, 'labels'> = $props();
	const id = $props.id();
	let chart = $derived(skyChart(level, round));
	let labels = $derived(skyPatternLabels[locale]);
	let count = $state(0);
	let mistake = $state(false);
	let focusCell = $state(0);
	let board: HTMLDivElement;
	let route = $derived(chart.route.map(skyCoordinate));
	let last = $derived(chart.route[Math.max(0, count - 1)]);
	let relative = $derived(level === 2 && count > 0 && count < route.length);
	let bearing = $derived(relative ? skyBearing(last, chart.route[count]) : []);
	let trace = $derived(
		chart.route
			.slice(0, count)
			.map(([x, y]) => x + 0.5 + ',' + (y + 0.5))
			.join(' ')
	);

	function plot(cell: number, coordinate: string) {
		if (solved || count >= route.length) return;
		focusCell = cell;
		mistake = coordinate !== route[count];
		if (mistake) return;
		count++;
		if (count === route.length) finish();
	}

	function move(event: KeyboardEvent, cell: number) {
		const size = chart.size;
		let next = cell;
		switch (event.key) {
			case 'ArrowLeft':
				if (cell % size > 0) next--;
				break;
			case 'ArrowRight':
				if (cell % size < size - 1) next++;
				break;
			case 'ArrowUp':
				if (cell >= size) next -= size;
				break;
			case 'ArrowDown':
				if (cell < size * (size - 1)) next += size;
				break;
			case 'Home':
				next -= cell % size;
				break;
			case 'End':
				next += size - 1 - (cell % size);
				break;
			default:
				return;
		}
		event.preventDefault();
		focusCell = next;
		board.querySelector<HTMLButtonElement>('[data-cell="' + next + '"]')?.focus();
	}
</script>

<div class="instrument" data-star-survey>
	<div class="readout" role="status">
		{#if count < route.length}
			<span>{labels.sighting} <b>{count + 1} / {route.length}</b></span>
			{#if relative}
				<div class="bearing">
					<small>{labels.from} <strong>{skyCoordinate(last)}</strong></small>
					{#each bearing as leg (leg.direction)}
						<span><b aria-hidden="true">{leg.arrow}</b> {leg.amount} {labels[leg.direction]}</span>
					{/each}
				</div>
			{:else}
				<strong class="target">{route[count]}</strong>
			{/if}
		{:else}
			<strong>{labels.charted}</strong><span>{count} / {route.length}</span>
		{/if}
	</div>
	<div class="frame" style:--size={chart.size}>
		<div class="columns" aria-hidden="true">
			{#each skyColumns.slice(0, chart.size) as letter (letter)}<b>{letter}</b>{/each}
		</div>
		<div class="rows" aria-hidden="true">
			{#each Array(chart.size).keys() as row (row)}<b>{row + 1}</b>{/each}
		</div>
		<div
			class="sky-grid"
			role="group"
			aria-label={labels.chart}
			aria-describedby={id}
			bind:this={board}
		>
			<svg
				viewBox={'0 0 ' + chart.size + ' ' + chart.size}
				preserveAspectRatio="none"
				aria-hidden="true"
			>
				<polyline
					points={trace}
					fill="none"
					stroke="#f0c679"
					stroke-width="2.8"
					vector-effect="non-scaling-stroke"
					stroke-linejoin="round"
				/>
			</svg>
			{#each Array(chart.size * chart.size).keys() as cell (cell)}
				{@const coord = skyCoordinate([cell % chart.size, Math.floor(cell / chart.size)])}
				{@const plotted = route.slice(0, count).includes(coord)}
				<button
					type="button"
					tabindex={focusCell === cell ? 0 : -1}
					disabled={solved}
					aria-label={coord}
					aria-pressed={plotted}
					data-cell={cell}
					data-coordinate={coord}
					class:plotted
					class:current={count > 0 && coord === route[count - 1]}
					onclick={() => plot(cell, coord)}
					onkeydown={(event) => move(event, cell)}
				>
					<span aria-hidden="true">✦</span>
				</button>
			{/each}
		</div>
	</div>
	<span {id} class="keyboard">{labels.keyboard}</span>
</div>
<p class="field-feedback" role="status">
	{mistake ? (relative ? labels.bearingRetry : labels.coordinateRetry) : ''}
</p>

<style>
	.instrument {
		overflow: hidden;
		border-radius: 14px;
		background: #142b3a;
		color: #f8edc8;
		border: 1px solid #475b65;
	}
	.readout {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 12px;
		min-height: 46px;
		padding: 9px 14px;
		background: #233e4b;
		font-size: 0.85rem;
	}
	.readout > span:first-child {
		color: #cfdbd5;
	}
	.readout b {
		color: #ffe3a3;
		white-space: nowrap;
	}
	.target {
		padding: 1px 10px;
		border: 1px solid #819888;
		border-radius: 5px;
		font-size: 1.15rem;
	}
	.bearing {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 2px 9px;
	}
	.bearing small {
		color: #d0dcd7;
	}
	.bearing span {
		white-space: nowrap;
	}
	.frame {
		display: grid;
		grid-template-columns: 16px minmax(0, 1fr);
		grid-template-rows: 22px auto;
		padding: 4px clamp(8px, 4%, 27px) 14px 7px;
		background:
			radial-gradient(ellipse at 15% 100%, #445777, transparent 70%),
			radial-gradient(ellipse at 98% 5%, #494668, transparent 55%), #112c3c;
	}
	.columns,
	.rows {
		display: grid;
		color: #e2ddbf;
		font:
			600 0.75rem/1 system-ui,
			sans-serif;
	}
	.columns {
		grid-column: 2;
		grid-template-columns: repeat(var(--size), 1fr);
	}
	.rows {
		grid-column: 1;
		grid-template-rows: repeat(var(--size), 1fr);
	}
	.columns b,
	.rows b {
		place-self: center;
	}
	.sky-grid {
		position: relative;
		display: grid;
		grid-template-columns: repeat(var(--size), minmax(0, 1fr));
		border: 1px solid #99c3c35c;
		background-image:
			radial-gradient(0.8px 0.8px at 9px 11px, #afc5d0 90%, transparent),
			radial-gradient(0.8px 0.8px at 38px 29px, #cbcecd 90%, transparent);
		background-size:
			61px 47px,
			79px 55px;
	}
	.sky-grid svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.sky-grid button {
		display: grid;
		position: relative;
		place-items: center;
		color: #c1d7de;
		padding: 0;
		min-width: 0;
		min-height: 44px;
		border-radius: 0;
		border: 0;
		box-shadow: inset -0.6px -0.6px #9abac044;
		background: transparent;
		font-size: 1rem;
	}
	.sky-grid button:focus-visible {
		outline-offset: -3px;
	}
	.sky-grid button:hover:not(:disabled) {
		background: #efffff14;
	}
	.sky-grid .plotted {
		color: #ffdd8b;
		text-shadow: 0 0 8px #ffce77;
	}
	.sky-grid .current span {
		border: 1px solid #ecd28a;
		border-radius: 50%;
		height: 26px;
		width: 26px;
		display: grid;
		place-content: center;
	}
	.keyboard {
		display: block;
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(100%);
	}
	@media (pointer: fine) {
		.keyboard {
			position: static;
			width: auto;
			height: auto;
			clip-path: none;
			font-size: 0.78rem;
			padding: 0 10px 8px;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.current span {
			animation: locate 380ms ease-out;
		}
		@keyframes locate {
			from {
				transform: scale(1.5);
				opacity: 0.4;
			}
		}
	}
</style>
