<script lang="ts">
	import { asset } from '$app/paths';
	import { onDestroy } from 'svelte';
	import { skyText } from '#lib/i18n/sky';
	import { pondText } from '#lib/i18n/pond';
	import {
		cargo,
		checkLift,
		wheelGoal,
		checkGears,
		type SkyGame,
		type SkyRound
	} from '#lib/learning/sky';
	import type { AgeBand, Locale, ChildProfile } from '#lib/types';
	import Emblem from './Emblem.svelte';
	let {
		game,
		band,
		locale,
		language,
		round = 0,
		experiment = false,
		avatar = 'panda',
		onresult,
		onrecord,
		slots = [],
		saving = false,
		play
	}: {
		game: SkyGame;
		band: AgeBand;
		locale: Locale;
		language: Locale;
		round?: SkyRound;
		experiment?: boolean;
		avatar?: ChildProfile['avatar'];
		onresult?: (won: boolean) => void;
		onrecord?: (row: number, value: number) => void;
		slots?: string[];
		saving?: boolean;
		play?: () => void;
	} = $props();
	let ui = $derived(skyText(locale)),
		copy = $derived(skyText(language));
	let lift = $derived(game === 'lift'),
		young = $derived(band === '4-6'),
		senior = $derived(band === '10-12');
	let load = $derived(cargo(band, round)),
		goal = $derived(wheelGoal(band, round));
	let left = $state(0),
		right = $state(0),
		idler = $state(false);
	let turns = $derived(left + 1),
		teeth = $derived((right + 1) * 8);
	let answer = $derived(
		lift ? checkLift(load, left, right) : checkGears(goal, turns, teeth, idler)
	);
	let running = $state(false),
		tested = $state(false),
		progress = $state(0);
	let win = $derived(!experiment && tested && answer.outcome === 'win'),
		locked = $derived(running || win);
	let frame = 0;
	onDestroy(() => cancelAnimationFrame(frame));
	function reset() {
		tested = false;
		progress = 0;
	}
	function test() {
		if (locked) return;
		reset();
		running = true;
		play?.();
		const reduce = matchMedia('(prefers-reduced-motion: reduce)');
		const duration = lift ? 1100 : Math.max(950, answer.value * 380);
		const start = performance.now();
		function animate(now: number) {
			progress = reduce.matches ? 1 : Math.min(1, Math.max(0, (now - start) / duration));
			if (progress < 1) {
				frame = requestAnimationFrame(animate);
				return;
			}
			running = false;
			tested = true;
			onresult?.(!experiment && answer.outcome === 'win');
		}
		animate(start);
	}
	// Pitch radii are proportional to tooth counts, and adjacent teeth are half a pitch apart.
	let radius = $derived(teeth * 2.5);
	let hub = $derived(160 - radius - (idler ? 40 : 20));
	let rotation = $derived(360 * turns * progress);
	let result = $derived(Math.floor(answer.value * progress + 1e-6));
	let balloons = $derived(
		Array.from({ length: left + right }, (_, i) => (i < left ? '#e65338' : '#1689bb'))
	);
</script>

{#snippet dial(label: string, v: number, display: number, max: number, set: (n: number) => void)}
	<div class="dial">
		<span>{label}</span>
		<div>
			<button
				type="button"
				aria-label={label + ' −'}
				disabled={locked || v === 0}
				onclick={() => {
					reset();
					set(v - 1);
				}}
			>
				−
			</button>
			<b>{display}</b><button
				type="button"
				aria-label={label + ' +'}
				disabled={locked || v === max}
				onclick={() => {
					reset();
					set(v + 1);
				}}
			>
				+
			</button>
		</div>
	</div>
{/snippet}

{#snippet gear(x: number, r: number, n: number, angle: number, fill: string, label: string)}
	<g transform={`translate(${x} 79)`}>
		<g transform={`rotate(${angle})`}>
			{#each Array.from({ length: n }).keys() as i (i)}
				<path
					transform={`rotate(${(360 * i) / n})`}
					d={`M-4 ${-r + 6}L-3 ${-r - 3}h6l1 9Z`}
					{fill}
					stroke="#341f27"
					stroke-width="1.2"
				/>
			{/each}
			<circle r={r - 3} {fill} stroke="#512e2c" stroke-width="1" />
			<circle r={r - 8} fill="#143854" stroke="#ffe896" stroke-width="1.8" />
			{#if r > 24}{#each [0, 60, 120] as a (a)}<path
						transform={'rotate(' + a + ')'}
						d={`M0 ${-r + 8}V${r - 8}`}
						stroke={fill}
						stroke-width="5"
					/>{/each}{/if}
			<circle cy={-r + 5} r="3" fill="#fff" stroke="#17334b" />
		</g>
		<circle r="10" fill="#142d40" stroke={fill} stroke-width="2" />
		<text y="4" text-anchor="middle" fill="#fff9dc" font-size="12" font-weight="800">{label}</text>
	</g>
{/snippet}

<div class="sky-board" data-game={game}>
	{#if !experiment}<p lang={language}>
			{lift ? (young ? copy.youngLift : copy.plan) : young ? copy.turn : copy.wheel}
			{!lift && senior ? copy.direction : ''}
		</p>{/if}
	<div
		class="scene"
		style:background-image={'linear-gradient(#0b294a55,#062341ab),url("' +
			asset('world/sky-harbour.webp') +
			'")'}
	>
		{#if !experiment}
			<div class="goal">
				{ui.target} · {lift ? ui.crates : ui.output} <b>{lift ? load.target : goal.turns}</b>
				{#if senior}
					· {lift ? ui.max + ' ' + load.limit : goal.clockwise ? '↻ ' + ui.cw : '↺ ' + ui.ccw}{/if}
			</div>
		{/if}
		{#if lift}
			<div class="sky">
				<div
					class="airship"
					style:bottom={5 +
						Math.min(1, answer.value / (experiment ? Math.max(1, answer.value) : load.target)) *
							progress *
							22 +
						'%'}
				>
					<svg viewBox="0 0 300 110" aria-hidden="true">
						{#each balloons as color, i (i)}
							{@const x =
								150 +
								(i - (balloons.length - 1) / 2) *
									Math.min(42, 250 / Math.max(1, balloons.length - 1))}
							{@const y = 25 + (i % 2) * 14}
							<line x1={x} y1={y + 18} x2="150" y2="107" stroke="#ffe0a2" stroke-width="1.5" />
							<g transform={`translate(${x},${y})`}>
								<path
									d="M0 24C-6 14-19 10-19-4A19 19 0 0 1 19-4C19 10 6 14 0 24Z"
									fill={color}
									stroke="#291f32"
									stroke-width="1.6"
								/>
								<path d="M0 22C-14 3-9-21 0-22C9-21 14 3 0 22Z" fill="#ffd471" />
								<ellipse
									cx="-9"
									cy="-13"
									rx="5"
									ry="2.4"
									fill="white"
									opacity=".8"
									transform="rotate(-30 -9 -13)"
								/>
								<text y="3" font-size="14" font-weight="900" text-anchor="middle" fill="#142d43">
									{i < left ? load.red : load.blue}
								</text>
							</g>
						{/each}
					</svg>
					<div class="pilot">
						<Emblem {avatar} size={53} happy={win} pose={running ? 'wave' : 'idle'} />
					</div>
					<div class="basket"></div>
				</div>
				{#if young && !experiment}<div class="boxes" aria-hidden="true">
						{#each Array.from({ length: load.target }).keys() as i (i)}<i class:packed={i < left}>
								×
							</i>{/each}
					</div>{/if}
			</div>
		{:else}
			<svg viewBox="0 0 320 158" class="mechanism" aria-hidden="true">
				{@render gear(hub + radius, radius, teeth, rotation, '#ffb949', 'A')}
				{#if idler}{@render gear(
						hub + 2 * radius + 20,
						20,
						8,
						22.5 - (rotation * teeth) / 8,
						'#92dabc',
						'·'
					)}{/if}
				{@render gear(
					hub + 2 * radius + (idler ? 60 : 20),
					20,
					8,
					idler ? (rotation * teeth) / 8 : 22.5 - (rotation * teeth) / 8,
					'#69d2fa',
					'B'
				)}
			</svg>
		{/if}
		<div class="readout">
			{lift ? ui.crates : ui.output} · {running || tested ? result : '?'}
			{#if !lift && tested}{idler ? '↻ ' + ui.cw : '↺ ' + ui.ccw}{/if}
		</div>
	</div>
	<div class="controls">
		{#if lift}
			{@render dial(ui.red + ' × ' + load.red, left, left, 5, (n) => (left = n))}
			{#if !young}{@render dial(
					ui.blue + ' × ' + load.blue,
					right,
					right,
					5,
					(n) => (right = n)
				)}{/if}
		{:else}
			{@render dial(ui.input, left, turns, 4, (n) => (left = n))}
			{#if !young}{@render dial(ui.teeth, right, teeth, 2, (n) => (right = n))}{/if}
			{#if senior}<button
					type="button"
					aria-pressed={idler}
					disabled={locked}
					onclick={() => {
						reset();
						idler = !idler;
					}}
				>
					{ui.idler}
					{idler ? '✓' : '+'}
				</button>{/if}
		{/if}
	</div>
	<div class="outcome" aria-live="polite">
		{#if tested}
			<strong>
				{lift
					? young
						? left
						: left + ' × ' + load.red + ' + ' + right + ' × ' + load.blue
					: young
						? turns
						: turns + ' × ' + teeth + ' ÷ 8'} = {answer.value}
			</strong>
			{#if !experiment}<span lang={language}>{copy[answer.outcome]}</span>{/if}
		{/if}
	</div>
	{#if tested && experiment && onrecord}
		<div class="controls">
			{#each slots as slot, i (i)}<button
					type="button"
					class="record"
					disabled={saving || !slot}
					onclick={() => onrecord?.(i, answer.value)}
				>
					{pondText(locale).record} · {slot || (i ? 'B' : 'A') + ' ✓'}
				</button>{/each}
		</div>
	{/if}
	{#if !win}<button
			type="button"
			class="run"
			disabled={running || (lift && !left && !right)}
			onclick={test}
		>
			{ui.run}
		</button>{/if}
</div>

<style>
	.sky-board {
		color: #122e41;
		display: grid;
		gap: 14px;
		min-width: 0;
		container-type: inline-size;
	}
	p {
		margin: 0;
		line-height: 1.55;
	}
	.scene {
		background-size: cover;
		background-position: center;
		border: 2px solid #163b52;
		border-radius: 20px;
		overflow: hidden;
		color: #fff4d7;
		font: 800 0.9rem/1.4 var(--font-display);
	}
	.goal,
	.readout {
		text-align: center;
		background: #08263be8;
		padding: 8px 10px;
	}
	.goal b {
		color: #ffd05c;
		font-size: 1.15rem;
	}
	.mechanism {
		display: block;
		width: 100%;
		height: clamp(150px, 48cqw, 246px);
		background: #09294166;
		filter: drop-shadow(0 3px 2px #09172599);
	}
	.sky {
		position: relative;
		height: 202px;
	}
	.airship {
		position: absolute;
		width: min(100%, 300px);
		left: 50%;
		translate: -50% 0;
	}
	.airship svg {
		display: block;
		width: 100%;
	}
	.pilot {
		position: absolute;
		bottom: 15px;
		left: 50%;
		translate: -50% 0;
	}
	.basket {
		position: relative;
		margin: 0 auto;
		width: 70px;
		height: 24px;
		border-radius: 4px 4px 16px 16px;
		background: repeating-linear-gradient(45deg, #d28832 0 5px, #ffe093 5px 8px);
		border: 3px solid #492337;
		box-shadow: 0 -4px #fbb446;
	}
	.boxes {
		position: absolute;
		left: 6%;
		bottom: 8%;
		display: grid;
		gap: 3px;
	}
	.boxes i {
		width: 24px;
		height: 23px;
		background: #ffe0a2;
		color: #9e4c20;
		border: 2px solid #68352c;
		text-align: center;
		border-radius: 4px;
		line-height: 19px;
		font-style: normal;
		font-size: 1.5rem;
	}
	.boxes .packed {
		background: #75efbf;
	}
	.controls,
	.dial div {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: 10px;
	}
	.dial {
		display: grid;
		justify-items: center;
		gap: 5px;
		font: 800 0.87rem/1.4 var(--font-display);
	}
	.dial b {
		min-width: 22px;
		text-align: center;
		font-size: 1rem;
	}
	button {
		color: #fff7d4;
		background: #154453;
		border: 0;
		border-radius: 14px;
		box-shadow: 0 3px #102f41;
		min-height: 44px;
		padding: 7px 14px;
		font: 800 0.94rem/1.3 var(--font-display);
	}
	button:disabled {
		opacity: 0.55;
	}
	.dial button {
		width: 44px;
		font-size: 1.25rem;
	}
	button:active:enabled {
		translate: 0 2px;
	}
	button:focus-visible {
		outline: 3px solid #da8027;
		outline-offset: 3px;
	}
	.run,
	[aria-pressed='true'] {
		background: #ffcf61;
		color: #10273d;
		box-shadow: 0 4px #b15d25;
	}
	.run {
		justify-self: center;
		padding: 10px 24px;
		border-radius: 30px;
		margin-bottom: 4px;
	}
	.outcome {
		display: grid;
		text-align: center;
		gap: 5px;
	}
	.outcome:empty {
		display: none;
	}
	@container (max-width:350px) {
		.dial div {
			gap: 4px;
		}
		.dial {
			font-size: 0.77rem;
		}
		.controls {
			gap: 8px;
		}
	}
</style>
