<script lang="ts">
	import { onMount } from 'svelte';
	import { getMessages, type Locale } from '#lib/i18n/index';
	import {
		BLANK,
		SIDE,
		edges,
		measureGrid,
		gridValue,
		rectangle,
		toggleSquare
	} from '#lib/learning/grid';
	let {
		locale,
		unit,
		designs = $bindable()
	}: { locale: Locale; unit: 'tiles' | 'fence'; designs: (string | null)[] } = $props();
	let m = $derived(getMessages(locale));
	let active = $state(0);
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});
	let width = $state(3);
	let height = $state(2);
	let focused = $state(0);
	let board: HTMLDivElement;
	let history = $state<Record<number, (string | null)[]>>({});
	let young = $derived(designs.length === 2);
	let current = $derived(designs[active] ?? BLANK);
	let stats = $derived(measureGrid(current));
	let source = $derived(active === 0 ? designs.length / 2 : active - 1);
	function tag(i: number) {
		const half = designs.length / 2;
		return (i < half ? 'A' : 'B') + (young ? '' : String((i % half) + 1));
	}
	function change(next: string | null) {
		if (designs[active] === next) return;
		history[active] = [...(history[active] ?? []).slice(-35), designs[active]];
		designs[active] = next;
	}
	function undo() {
		const past = history[active];
		if (past?.length) designs[active] = past.pop() ?? null;
	}
	function move(event: KeyboardEvent, i: number) {
		const byKey: Record<string, number> = {
			ArrowLeft: -1,
			ArrowRight: 1,
			ArrowDown: SIDE,
			ArrowUp: -SIDE
		};
		const delta = byKey[event.key];
		if (!delta) return;
		event.preventDefault();
		const target = i + delta;
		if (
			target < 0 ||
			target >= SIDE * SIDE ||
			(Math.abs(delta) === 1 && Math.floor(i / SIDE) !== Math.floor(target / SIDE))
		)
			return;
		board.querySelectorAll('button')[target]?.focus();
	}
</script>

<fieldset class="studio" class:young disabled={!ready}>
	<p>{young ? m.gridYoung : m.gridHelp}</p>
	<div class="designs">
		{#each designs as design, i (i)}
			<input type="hidden" name="reading" value={design ?? ''} />
			<button
				class="design"
				type="button"
				aria-pressed={i === active}
				onclick={() => (active = i)}
				aria-label={`${m.gridName} ${tag(i)}`}
			>
				<span>{tag(i)}</span>
				<svg aria-hidden="true" viewBox="0 0 6 6">
					<rect width="6" height="6" fill="#e1e7d8" />
					{#each (design ?? BLANK).split('') as cell, j (j)}
						{#if cell === '1'}<rect
								x={j % SIDE}
								y={Math.floor(j / SIDE)}
								width="1"
								height="1"
								fill="#246553"
							/>{/if}
					{/each}
				</svg>
				<strong>{design === null ? '—' : gridValue(design, unit)}</strong>
			</button>
		{/each}
	</div>
	<div class="workspace">
		<div class="board" bind:this={board} role="group" aria-label={m.gridName + ' ' + tag(active)}>
			{#each current.split('') as cell, i (i)}
				{@const edge = edges(current, i)}
				<button
					type="button"
					class="tile"
					class:filled={cell === '1'}
					aria-label={`${m.gridRow} ${Math.floor(i / SIDE) + 1} · ${m.gridColumn} ${(i % SIDE) + 1}`}
					aria-pressed={cell === '1'}
					tabindex={focused === i ? 0 : -1}
					onfocus={() => (focused = i)}
					onkeydown={(event) => move(event, i)}
					onclick={() => change(toggleSquare(current, i))}
					style:border-width={cell === '1'
						? edge.map((outer) => (outer ? '2px' : '0.5px')).join(' ')
						: '1px'}
					style:border-color={cell === '1'
						? edge.map((outer) => (outer ? '#184d3a' : '#a2cbb1')).join(' ')
						: '#d5d9c8'}
				>
					{#if cell === '1'}
						<svg aria-hidden="true" viewBox="0 0 32 32" fill="none">
							<path d="M7 23C3 10 14 9 25 6c1 10-1 22-18 17Z" fill="#d5ef9e" />
							<path
								d="M6 26 20 12m-7 7 6-1m-6 1 1-6"
								stroke="#286448"
								stroke-width="1.8"
								stroke-linecap="round"
							/>
						</svg>
					{:else}<span aria-hidden="true"></span>{/if}
				</button>
			{/each}
		</div>
		<div class="tools">
			<div class="metrics" aria-live="polite">
				<div class:chosen={unit === 'tiles'}><strong>{stats.area}</strong>{m.gridArea}</div>
				{#if !young || unit === 'fence'}<div class:chosen={unit === 'fence'}>
						<strong>{stats.perimeter}</strong>{m.gridPerimeter}
					</div>{/if}
			</div>
			{#if !young}
				<details>
					<summary>{m.gridRectangle}</summary>
					<div class="dimensions">
						<label>
							{m.gridRows}
							<select bind:value={height}>
								{#each [1, 2, 3, 4, 5, 6] as n (n)}<option value={n}>{n}</option>{/each}
							</select>
						</label>
						<label>
							{m.gridColumns}
							<select bind:value={width}>
								{#each [1, 2, 3, 4, 5, 6] as n (n)}<option value={n}>{n}</option>{/each}
							</select>
						</label>
					</div>
					<button type="button" onclick={() => change(rectangle(height, width))}>
						{m.gridFill}
						{height} × {width}
					</button>
				</details>
			{/if}
			<button
				type="button"
				disabled={designs[source] === null}
				onclick={() => change(designs[source])}
			>
				{m.gridCopy}
				{tag(source)}
			</button>
			<button type="button" disabled={!history[active]?.length} onclick={undo}>{m.gridUndo}</button>
			<button type="button" disabled={designs[active] === null} onclick={() => change(null)}>
				{m.gridErase}
			</button>
		</div>
	</div>
</fieldset>

<style>
	.studio {
		border: 0;
		padding: 0;
		min-width: 0;
		margin: 0;
		container-type: inline-size;
		margin-bottom: 14px;
	}
	p {
		font-size: 0.87rem;
		line-height: 1.55;
		margin-bottom: 12px;
	}
	button,
	select {
		font: inherit;
		color: var(--forest);
		border: 1px solid #becab6;
		background: #fffefa;
		border-radius: 9px;
		min-height: 38px;
		cursor: pointer;
	}
	button:not(:disabled):hover {
		background: #edf5dc;
	}
	button:focus-visible,
	select:focus-visible {
		outline: 3px solid #bf660e;
		outline-offset: 2px;
		z-index: 1;
	}
	button:disabled {
		opacity: 0.5;
		cursor: default;
	}
	.designs {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 5px;
		margin: 12px 0 16px;
	}
	.young .designs {
		grid-template-columns: 1fr 1fr;
	}
	.design {
		padding: 7px 3px;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: 6px;
		font-size: 0.81rem;
		font-weight: 650;
	}
	.design svg {
		width: 26px;
		height: 26px;
		border-radius: 3px;
	}
	.design[aria-pressed='true'],
	.design[aria-pressed='true']:hover {
		background: #1d563f;
		color: white;
		border-color: #1d563f;
	}
	.design strong {
		font-variant-numeric: tabular-nums;
		font-size: 0.98rem;
	}
	.workspace {
		display: grid;
		grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
		align-items: start;
		gap: 16px;
	}
	.board {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		background: #e5e9d8;
		padding: 6px;
		border: 1px solid #adb99f;
		border-radius: 12px;
		width: 100%;
		max-width: 390px;
		margin-inline: auto;
		overflow: visible;
	}
	.tile {
		display: grid;
		place-items: center;
		position: relative;
		aspect-ratio: 1;
		min-width: 0;
		min-height: 0;
		padding: 0;
		box-sizing: border-box;
		border-radius: 2px;
	}
	.tile.filled {
		background: #468868;
	}
	.tile.filled:hover:not(:disabled) {
		background: #30684e;
	}
	.tile span {
		background: #c9d2bb;
		border-radius: 50%;
		width: 4px;
		height: 4px;
	}
	.tile svg {
		position: absolute;
		width: 74%;
		height: 74%;
	}
	.tools {
		display: grid;
		gap: 7px;
		min-width: 0;
		font-size: 0.83rem;
	}
	.tools button {
		font-weight: 600;
		line-height: 1.3;
		padding: 6px;
		width: 100%;
		overflow-wrap: anywhere;
	}
	.metrics,
	.dimensions {
		display: flex;
		gap: 6px;
	}
	.metrics div {
		flex: 1;
		background: #e6ecdc;
		border-radius: 9px;
		line-height: 1.25;
		font-size: 0.76rem;
		padding: 8px;
		overflow-wrap: anywhere;
	}
	.metrics strong {
		display: block;
		font: 600 1.5rem/1.2 var(--font-display);
		margin-bottom: 4px;
	}
	.metrics .chosen {
		background: #fae3aa;
		color: #503b10;
	}
	summary {
		cursor: pointer;
		padding: 7px 0;
		font-weight: 650;
	}
	.dimensions {
		margin-block: 5px 8px;
	}
	label {
		display: grid;
		gap: 3px;
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	select {
		width: 100%;
		padding: 5px;
	}
	@container (max-width:490px) {
		.workspace {
			grid-template-columns: minmax(0, 1fr);
		}
		.designs {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.design {
			gap: 4px;
		}
		.design svg {
			width: 19px;
			height: 19px;
		}
	}
</style>
