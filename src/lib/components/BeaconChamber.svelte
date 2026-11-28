<script lang="ts">
	import { tick } from 'svelte';
	import { formatMessage } from '#lib/i18n/index';
	import { beaconCopy } from '#lib/i18n/beacon';
	import { beaconBoard, solveBeacon, traceBeacon } from '#lib/learning/beacon';
	import type { AgeBand, Locale } from '#lib/types';

	let {
		locale,
		ageBand,
		oncomplete,
		onrestart
	}: { locale: Locale; ageBand: AgeBand; oncomplete: () => void; onrestart?: () => void } =
		$props();
	const id = $props.id();
	const fresh = { round: 0, flips: 0, hint: -1 };
	let game = $state({ ...fresh, age: '' as AgeBand | '' });
	let run = $derived(game.age === ageBand ? game : fresh);
	let board = $derived(beaconBoard(ageBand, run.round));
	let mask = $derived(board.initial ^ run.flips);
	let beam = $derived(traceBeacon(board, mask));
	let path = $derived(beam.points.map(([x, y]) => x + ',' + y).join(' '));
	let t = $derived(beaconCopy[locale]);
	let heading = $state<HTMLHeadingElement>();
	let result = $state<HTMLDivElement>();

	function position([x, y]: readonly [number, number]) {
		return formatMessage(t.position, { y: y + 1, x: x + 1 });
	}

	async function turn(mirror: number) {
		if (beam.lit) return;
		game = { age: ageBand, round: run.round, flips: run.flips ^ (1 << mirror), hint: -1 };
		if (beam.lit) {
			oncomplete();
			await tick();
			result?.focus();
		}
	}
	function showHint() {
		game = { ...run, age: ageBand, hint: solveBeacon(board, mask)[0] ?? -1 };
	}
	async function replay() {
		game = { ...fresh, age: ageBand, round: run.round + 1 };
		onrestart?.();
		await tick();
		heading?.focus();
	}
</script>

<section class="chamber" aria-labelledby={id + '-heading'} lang={locale}>
	<h3 id={id + '-heading'} tabindex="-1" bind:this={heading}>{t.title}</h3>
	<p class="instruction">{t.instruction}</p>

	<div class="instrument" class:lit={beam.lit}>
		<div class="bench" style:--w={board.width} style:--h={board.height}>
			<svg class="light" viewBox={'0 0 ' + board.width + ' ' + board.height} aria-hidden="true">
				<polyline class="halo" points={path} />
				<polyline class="ray" points={path} />
				<polyline class="spark" points={path} />
			</svg>

			<span
				class="fitting source"
				style:--x={board.emitter[0]}
				style:--y={board.emitter[1]}
				aria-hidden="true"
			>
				<svg viewBox="0 0 48 48" class:west={board.heading === 'west'}>
					<path d="M9 12h15l8 7h7v10h-7l-8 7H9z" fill="#9f7848" stroke="#f2cf82" stroke-width="2" />
					<path d="M11 16h9v16h-9z" fill="#203f47" /><path
						d="M28 18v12m5-10v8"
						stroke="#fff4ac"
						stroke-width="3"
					/>
					<path d="m39 20 5 4-5 4" fill="none" stroke="#ffdc7c" stroke-width="2" />
				</svg>
			</span>
			<span
				class="fitting receiver"
				style:--x={board.receiver[0]}
				style:--y={board.receiver[1]}
				aria-hidden="true"
			>
				<span class="lens"><i></i></span>
			</span>
			{#each board.mirrors as cell, i (i)}
				{@const falls = Boolean(mask & (1 << i))}
				<button
					type="button"
					class="mirror"
					class:hinted={run.hint === i}
					class:reached={beam.mirrors.includes(i)}
					style:--x={cell[0]}
					style:--y={cell[1]}
					disabled={beam.lit}
					aria-label={t.turn +
						' ' +
						(i + 1) +
						', ' +
						position(cell) +
						', ' +
						(falls ? t.falling : t.rising)}
					onclick={() => turn(i)}
				>
					<span class="mount" aria-hidden="true">
						<i class="glass" class:falls></i><b>{i + 1}</b>
					</span>
				</button>
			{/each}
		</div>
	</div>
	<p class="sr-only" aria-live="polite" aria-atomic="true">
		{#if !beam.lit}
			{#if beam.mirrors.length}{t.path} · {beam.mirrors.map((i) => i + 1).join(', ')}.
			{/if}
			{formatMessage(t.exit, { direction: t.direction[beam.direction] })}
		{/if}
	</p>
	{#if beam.lit}
		<div class="completion" tabindex="-1" bind:this={result}>
			<span class="lit-seal" aria-hidden="true">✦</span>
			<div>
				<strong>{t.lit}</strong>
				<p>{t.discovery}</p>
			</div>
			<button class="action" type="button" onclick={replay}>
				{t.replay} <span aria-hidden="true">↻</span>
			</button>
		</div>
	{:else}
		<div class="help">
			<button class="hint-button" type="button" onclick={showHint}>
				{t.hint} <span aria-hidden="true">✧</span>
			</button>
			<span class="suggestion" role="status">
				{run.hint >= 0 ? formatMessage(t.hintText, { id: run.hint + 1 }) : ''}
			</span>
		</div>
	{/if}
	<details class="description">
		<summary>{t.layout}</summary>
		<p>
			{t.emitter} · {position(board.emitter)}. {formatMessage(t.travel, {
				direction: t.direction[board.heading]
			})}
		</p>
		<p>{t.receiver} · {position(board.receiver)}.</p>
		<ul>
			{#each board.mirrors as cell, i (i)}<li>{t.mirror} {i + 1} · {position(cell)}.</li>{/each}
		</ul>
	</details>
</section>

<style>
	.chamber {
		color: #193b39;
		max-width: 620px;
		margin-inline: auto;
		min-width: 0;
	}
	h3 {
		font: 650 clamp(1.6rem, 4vw, 2.1rem)/1.15 var(--font-display);
		margin: 0;
	}
	.instruction {
		font-size: 0.92rem;
		line-height: 1.55;
		margin: 0.4rem 0 0.8rem;
	}
	.instrument {
		position: relative;
		max-width: 440px;
		margin-inline: auto;
		padding: clamp(8px, 1.5vw, 13px);
		border-radius: 18px;
		border: 1px solid #7c7562;
		background: linear-gradient(140deg, #c0aa77, #6c7978 24%, #273e46 65%, #b49b6c);
		box-shadow:
			inset 0 0 0 2px #24383a,
			0 3px 0 #56706a33;
	}
	.bench {
		position: relative;
		isolation: isolate;
		aspect-ratio: var(--w) / var(--h);
		margin: auto;
		border-radius: 10px;
		overflow: hidden;
		background-color: #122932;
		background-image:
			linear-gradient(90deg, #72938840 1px, transparent 1px),
			linear-gradient(#72938840 1px, transparent 1px),
			radial-gradient(ellipse at 36% 35%, #285051, transparent 78%);
		background-size:
			calc(100% / var(--w)) 100%,
			100% calc(100% / var(--h)),
			100% 100%;
		outline: 1px solid #495f5a;
		box-shadow: inset 0 0 24px #0c19287a;
	}
	.light {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.light polyline {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.halo {
		stroke: #fbb45a;
		stroke-width: 0.17;
		opacity: 0.24;
	}
	.ray {
		stroke: #ffcf6c;
		stroke-width: 0.055;
	}
	.spark {
		stroke: #fff6ce;
		stroke-width: 0.026;
		stroke-dasharray: 0.12 0.6;
	}
	.fitting,
	.mirror {
		position: absolute;
		left: calc(100% * var(--x) / var(--w));
		top: calc(100% * var(--y) / var(--h));
		width: calc(100% / var(--w));
		height: calc(100% / var(--h));
		display: grid;
		place-items: center;
	}
	.fitting {
		pointer-events: none;
	}
	.source svg {
		width: 80%;
		height: 80%;
		filter: drop-shadow(0 0 4px #f2b54e6b);
	}
	.source svg.west {
		transform: rotate(180deg);
	}
	.lens {
		width: 69%;
		aspect-ratio: 1;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: repeating-conic-gradient(#ceae74 0 6deg, #586d6b 6deg 15deg);
		box-shadow: 0 2px 5px #031922;
	}
	.lens i {
		width: 80%;
		height: 80%;
		border: 2px solid #a1cdd0;
		border-radius: 50%;
		background: radial-gradient(
			ellipse at 36% 29%,
			#f2ffff 0 5%,
			#82d5e5 8%,
			#31758b 35%,
			#194653 65%,
			#92d8df
		);
	}
	.lit .lens {
		box-shadow: 0 0 13px 6px #ffc357a8;
	}
	.lit .lens i {
		border-color: #fff1ba;
		background: radial-gradient(circle, #fffde4 15%, #ffe286 55%, #e6a845 75%, #f8e0a1);
	}
	.mirror {
		background: none;
		border: 0;
		border-radius: 8px;
		padding: 0;
		touch-action: manipulation;
		cursor: pointer;
	}
	.mirror:disabled {
		opacity: 1;
		cursor: default;
	}
	.mount {
		position: relative;
		width: 73%;
		aspect-ratio: 1;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, #3e686b, #223e48);
		border: 2px solid #9c9b82;
		box-shadow: 0 2px 5px #061b23;
		display: grid;
		place-items: center;
	}
	.glass {
		position: absolute;
		left: 4%;
		width: 92%;
		height: 14%;
		border-radius: 5px;
		transform: rotate(-45deg);
		background: linear-gradient(to bottom, #f3ffff 5%, #a4dce1 40%, #598889 58%, #c1e1d5);
		box-shadow: 0 1px 2px #0c282c;
	}
	.glass.falls {
		transform: rotate(45deg);
	}
	.reached .mount {
		border-color: #e5bc7a;
	}
	.mount b {
		align-self: end;
		justify-self: end;
		background: #193339;
		color: #fff0c3;
		font-size: clamp(0.6rem, 1.35vw, 0.8rem);
		line-height: 1.2;
		border: 1px solid #bda579;
		padding: 1px 4px;
		border-radius: 6px;
		z-index: 1;
		transform: translate(20%, 10%);
	}
	.mirror:hover .mount {
		border-color: #ffe5ae;
	}
	.hinted .mount {
		outline: 3px dashed #ffe08d;
		outline-offset: 3px;
	}
	.mirror:focus-visible {
		outline: 3px solid #f8dda3;
		outline-offset: -3px;
	}
	.help {
		display: flex;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
		margin-top: 10px;
	}
	.hint-button,
	.action {
		border-radius: 10px;
		min-height: 44px;
		padding: 8px 13px;
		border: 1px solid #84948a;
		background: #fffaf1;
		color: #20423f;
		font-weight: 700;
		cursor: pointer;
	}
	.hint-button span,
	.action span {
		margin-left: 5px;
	}
	.suggestion {
		color: #435d55;
		font-size: 0.86rem;
	}
	.completion {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: 8px 12px;
		background: #ddebd7;
		border: 1px solid #a3bd9e;
		border-radius: 14px;
		margin-top: 12px;
		padding: 14px;
	}
	.lit-seal {
		font-size: 26px;
		width: 42px;
		height: 42px;
		border-radius: 50%;
		background: #325646;
		display: grid;
		place-items: center;
		color: #ffe092;
	}
	.completion p,
	.description p,
	.description li {
		font-size: 0.84rem;
		line-height: 1.45;
	}
	.action {
		grid-column: 2;
		justify-self: start;
		background: #214e42;
		color: #fff4cc;
		border-color: #214e42;
	}
	.description {
		color: #436058;
		margin-top: 5px;
	}
	.description summary {
		width: fit-content;
		min-height: 44px;
		align-content: center;
		font-size: 0.84rem;
		cursor: pointer;
		text-underline-offset: 3px;
		text-decoration: underline;
	}
	.description ul {
		padding-left: 1.2rem;
		margin: 0.4rem 0;
	}
	@media (max-width: 460px) {
		.instrument {
			padding: 7px;
		}
	}
	@media (min-width: 461px) and (max-height: 550px) {
		.instrument {
			max-width: 340px;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.glass {
			transition: transform 0.18s ease-out;
		}
		.spark {
			animation: flow 1.8s linear infinite;
		}
		.completion {
			animation: rise 0.25s ease-out;
		}
		@keyframes flow {
			to {
				stroke-dashoffset: -0.72;
			}
		}
		@keyframes rise {
			from {
				opacity: 0;
				transform: translateY(5px);
			}
		}
	}
</style>
