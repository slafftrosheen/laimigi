<script lang="ts">
	import { onDestroy } from 'svelte';
	import { waterCodeText } from '#lib/i18n/water-code';
	import {
		beetleBoard,
		executeProgram,
		type Command,
		type BeetleFrame,
		type BeetleResult
	} from '#lib/learning/water-code';
	import { steps, type PuzzleProps } from '#lib/learning/field-puzzles';
	import Icon from '#lib/components/Icon.svelte';
	let { locale, labels, level, round, solved, finish }: PuzzleProps = $props();
	let t = $derived(waterCodeText[locale]);
	let board = $derived(beetleBoard(level, round));
	let program = $state<Command[]>([]);
	let frame = $state<BeetleFrame | null>(null);
	let running = $state(false);
	let failure = $state<BeetleResult | ''>('');
	let stoppedAt = $state(-1);
	let timer: ReturnType<typeof setTimeout> | undefined;
	onDestroy(() => clearTimeout(timer));
	let last = $derived(program[program.length - 1]);
	let cell = $derived(frame?.cell ?? board.start);
	let collected = $derived(frame?.pages ?? 0);
	function edit(next: Command[]) {
		if (running || solved || next.length > board.slots) return;
		program = next;
		frame = null;
		failure = '';
		stoppedAt = -1;
	}
	function repeat() {
		if (!last || last.count >= 3) return;
		edit([...program.slice(0, -1), { ...last, count: last.count + 1 }]);
	}
	function undo() {
		if (!last) return;
		const next = program.slice(0, -1);
		if (last.count > 1) next.push({ ...last, count: last.count - 1 });
		edit(next);
	}
	function run() {
		if (solved || running || !program.length) return;
		const result = executeProgram(board, program, level === 2);
		let index = 0;
		frame = result.frames[0];
		failure = '';
		stoppedAt = -1;
		running = true;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		function advance() {
			if (reduced) index = result.frames.length - 1;
			frame = result.frames[index];
			if (index === result.frames.length - 1) {
				running = false;
				if (result.result === 'delivered') finish();
				else {
					failure = result.result;
					stoppedAt = result.stoppedAt;
				}
			} else {
				index++;
				timer = setTimeout(advance, 210);
			}
		}
		advance();
	}
	let feedback = $derived(
		failure === 'blocked'
			? t.obstacle
			: failure === 'order' || failure === 'return' || failure === 'missing'
				? t[failure]
				: ''
	);
</script>

<div class="archive" data-archive={level}>
	<div class="map-header">
		<span><Icon name="library" size={16} /> {t.desk}</span><strong>
			{t.pages}
			{collected}/{board.pages.length}
		</strong>
	</div>
	<div class="floor" style:--cols={board.width}>
		{#each Array(board.width * board.height).keys() as i (i)}
			{@const wall = board.shelves.includes(i)}
			{@const page = board.pages.indexOf(i) + 1}
			{@const here = cell === i}
			{@const desk = board.desk === i}
			<div
				class="cell"
				class:wall
				class:desk
				class:here
				class:visited={page > 0 && page <= collected}
				role="img"
				aria-label={labels.row +
					' ' +
					(Math.floor(i / board.width) + 1) +
					', ' +
					labels.column +
					' ' +
					((i % board.width) + 1) +
					'. ' +
					[
						here ? labels.beetle : '',
						wall ? labels.shelf : '',
						desk ? t.desk : '',
						page ? t.page + ' ' + page : ''
					]
						.filter(Boolean)
						.join(', ')}
			>
				{#if wall}<i class="spines"></i>
				{:else if here}
					<svg viewBox="0 0 50 50" class="beetle" aria-hidden="true">
						<path
							d="m17 13-5-6m21 6 5-6M14 24l-7-4m8 12-8 3m29-11 7-4m-8 12 8 3"
							stroke="#e7dbae"
							stroke-width="2.4"
							stroke-linecap="round"
							fill="none"
						/>
						<ellipse cx="25" cy="17" rx="8" ry="7" fill="#f1ca85" /><ellipse
							cx="25"
							cy="29"
							rx="12"
							ry="11"
							fill="#a8dcad"
						/><path d="M25 19v20" stroke="#456757" stroke-width="2" /><g fill="#456757">
							<circle cx="18" cy="27" r="2.2" /><circle cx="31" cy="31" r="2.3" />
						</g>
					</svg>
				{:else if desk}<Icon name="library" size={23} />
				{:else if page}<span class="leaf">{page <= collected ? '✓' : page}</span>
				{:else}<i class="dot"></i>{/if}
			</div>
		{/each}
	</div>
	<div class="controls">
		<div class="meter"><span>{t.memory}</span><b>{program.length} / {board.slots}</b></div>
		<div class="tape" role="group" aria-label={labels.program}>
			{#each Array(board.slots).keys() as i (i)}
				{@const cmd = program[i]}
				{#if cmd}<button
						type="button"
						data-command={i}
						class:active={running && frame?.command === i}
						class:bad={!!failure && stoppedAt === i}
						aria-label={labels.remove +
							' · ' +
							t.command +
							' ' +
							(i + 1) +
							' · ' +
							labels.directions[cmd.direction] +
							' ×' +
							cmd.count}
						disabled={running || solved}
						onclick={() => edit(program.filter((_, j) => i !== j))}
					>
						{steps[cmd.direction]}{#if cmd.count > 1}<small>×{cmd.count}</small>{/if}
					</button>{:else}<i aria-hidden="true"></i>{/if}
			{/each}
		</div>
		<div class="commands">
			{#each steps as arrow, dir (dir)}<button
					type="button"
					class="field-key"
					data-code-dir={dir}
					aria-label={labels.directions[dir]}
					disabled={solved || running || program.length === board.slots}
					onclick={() => edit([...program, { direction: dir, count: 1 }])}
				>
					{arrow}
				</button>{/each}
		</div>
		{#if level === 2}<button
				type="button"
				class="field-action repeat"
				data-code-repeat
				disabled={solved || running || !last || last.count === 3}
				onclick={repeat}
			>
				<b>×</b>
				{t.repeat}
			</button>{/if}
		<div class="program-actions">
			<button
				type="button"
				class="field-action"
				data-code-run
				disabled={solved || running || !program.length}
				onclick={run}
			>
				▶ {labels.run}
			</button>
			<button
				type="button"
				class="field-action quiet"
				disabled={solved || running || !program.length}
				onclick={undo}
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
<p class="field-feedback" role="status">
	{running ? labels.running : feedback ? t.command + ' ' + (stoppedAt + 1) + '. ' + feedback : ''}
</p>

<style>
	.archive {
		background: linear-gradient(145deg, #39334e, #212e41);
		padding: clamp(9px, 3%, 17px);
		border-radius: 15px;
		color: #fff1d0;
	}
	.map-header,
	.meter {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
		flex-wrap: wrap;
		font-size: 0.82rem;
	}
	.map-header,
	.floor,
	.controls {
		max-width: 350px;
		margin: auto;
	}
	.map-header {
		margin-bottom: 0.55rem;
	}
	.map-header span {
		display: inline-flex;
		align-items: center;
		gap: 5px;
	}
	.floor {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		gap: 3px;
	}
	.cell {
		border: 1px solid #637080;
		border-radius: 5px;
		aspect-ratio: 1.5;
		display: grid;
		place-items: center;
		min-width: 0;
		background: #47546a;
	}
	.cell.here {
		border-color: #b2dbc2;
		background: #4e6c69;
	}
	.cell.desk {
		color: #fecf82;
		background: #6b5c47;
		border-style: dashed;
		border-color: #eac683;
	}
	.beetle {
		width: 85%;
		height: 90%;
		max-height: 44px;
	}
	.wall {
		background: #574542;
		padding: 5px 10%;
	}
	.spines {
		display: block;
		width: 100%;
		height: 80%;
		background: repeating-linear-gradient(
			76deg,
			#8e836e 0 3px,
			#c5ae78 3px 6px,
			#927268 6px 10px,
			#9aaea2 10px 13px
		);
		border-bottom: 3px solid #ac916e;
	}
	.dot {
		width: 3px;
		height: 3px;
		border-radius: 50%;
		background: #8b98a7;
	}
	.leaf {
		font:
			700 0.95rem/1.4 Georgia,
			serif;
		color: #51412d;
		background: #fff0bc;
		min-width: 20px;
		text-align: center;
		box-shadow: 2px 2px #927f63;
		transform: rotate(-6deg);
	}
	.visited .leaf {
		color: #32564a;
		background: #b9d5b7;
		box-shadow: none;
	}
	.controls {
		margin-top: 0.8rem;
	}
	.tape {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 3px;
		padding: 0.35rem 0 0.55rem;
	}
	.tape button,
	.tape i {
		box-sizing: border-box;
		width: 44px;
		max-width: 100%;
		height: 44px;
		border-radius: 4px;
	}
	.tape button {
		padding: 0;
		border: 1px solid #b4c2bc;
		color: #fff0c4;
		background: #445c62;
		font-size: 1rem;
		font-weight: 700;
	}
	.tape small {
		font-size: 0.7rem;
	}
	.tape i {
		border: 1px dashed #76828a;
	}
	.tape .active {
		background: #35664d;
		color: #f0ffde;
	}
	.tape .bad {
		border: 2px solid #edbc80;
	}
	.commands,
	.program-actions {
		display: flex;
		justify-content: center;
		gap: 5px;
		flex-wrap: wrap;
	}
	.commands button {
		font-size: 1.1rem;
	}
	.repeat {
		display: block;
		margin: 0.4rem auto;
	}
	.repeat b {
		font-size: 1.1rem;
	}
	.program-actions {
		margin-top: 0.45rem;
	}
</style>
