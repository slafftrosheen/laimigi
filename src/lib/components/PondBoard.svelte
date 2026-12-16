<script lang="ts">
	import { asset } from '$app/paths';
	import { onDestroy } from 'svelte';
	import { pondText } from '#lib/i18n/pond';
	import {
		flightGoal,
		flightPath,
		checkFlight,
		checkLanterns,
		flashSequence,
		lanternGoal,
		type PondGame,
		type Round
	} from '#lib/learning/pond';
	import type { AgeBand, Locale } from '#lib/types';
	import Icon from './Icon.svelte';
	let {
		game,
		band,
		locale,
		language,
		round = 0,
		experiment = false,
		onresult,
		onnote,
		onrecord,
		slots = [],
		saving = false
	}: {
		game: PondGame;
		band: AgeBand;
		locale: Locale;
		language: Locale;
		round?: Round;
		experiment?: boolean;
		onresult?: (win: boolean) => void;
		onnote?: (cue: 'flash' | 'hop') => void;
		onrecord?: (i: number, value: number) => void;
		slots?: string[];
		saving?: boolean;
	} = $props();
	let ui = $derived(pondText(locale)),
		copy = $derived(pondText(language));
	let flight = $derived(game === 'flight');
	let young = $derived(band === '4-6');
	let goal = $derived(flightGoal(band, round)),
		rhythm = $derived(lanternGoal(band, round));
	let start = $derived(experiment ? 0 : goal.start);
	let jumps = $state(1),
		stride = $state(1),
		repeats = $state(1);
	let bits = $state([false, false, false, false, false]);
	let pattern = $derived(
		bits
			.slice(0, rhythm.pattern.length)
			.map((on) => (on ? '1' : '0'))
			.join('')
	);
	let loops = $derived(experiment ? repeats : rhythm.loops);
	let path = $derived(flightPath(start, jumps, stride));
	let flashes = $derived(flashSequence(pattern, loops));
	let frames = $derived(flight ? path.slice(1) : flashes);
	let limit = $derived(young ? 5 : 20 + start);
	let step = $state(0),
		running = $state(false);
	let result = $state<ReturnType<typeof checkFlight> | ReturnType<typeof checkLanterns> | null>(
		null
	);
	let timer: ReturnType<typeof setInterval>;
	onDestroy(() => clearInterval(timer));
	let value = $derived(step ? frames[step - 1] : flight ? start : 0);
	let trace = $derived(path.slice(0, step + 1));
	let locked = $derived(running || (!experiment && result === 'win'));
	function change() {
		result = null;
		step = 0;
	}
	function run() {
		if (locked) return;
		change();
		running = true;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
		function tick() {
			step = reduce.matches ? frames.length : step + 1;
			if (!reduce.matches) {
				if (flight) onnote?.('hop');
				else if (pattern[(step - 1) % pattern.length] === '1') onnote?.('flash');
			}
			if (step >= frames.length) {
				clearInterval(timer);
				running = false;
				result = flight ? checkFlight(path, goal) : checkLanterns(pattern, rhythm);
				onresult?.(!experiment && result === 'win');
			}
		}
		if (reduce.matches) tick();
		else timer = setInterval(tick, flight ? 490 : 320);
	}
</script>

{#snippet adjust(title: string, n: number, max: number, set: (n: number) => void)}
	<div class="dial">
		<span>{title}</span>
		<div>
			<button
				type="button"
				disabled={locked || n <= 1}
				aria-label={title + ' −'}
				onclick={() => {
					change();
					set(n - 1);
				}}
			>
				−
			</button>
			<strong>{n}</strong>
			<button
				type="button"
				disabled={locked || n >= max}
				aria-label={title + ' +'}
				onclick={() => {
					change();
					set(n + 1);
				}}
			>
				+
			</button>
		</div>
	</div>
{/snippet}
<div class="board" data-game={game} class:experiment>
	{#if !experiment}
		<p lang={language} class="brief">
			{flight
				? young
					? copy.land
					: goal.via
						? copy.stop
						: copy.leap
				: young
					? copy.copy
					: copy.code}
			{!flight && rhythm.mirror ? copy.palindrome : ''}
		</p>
	{/if}
	<div
		class="water"
		style:background-image={'linear-gradient(180deg,#06133091,#092344b3),url("' +
			asset('world/firefly-pond.webp') +
			'")'}
	>
		{#if flight}
			<div class="mission">
				<span>{ui.start} <b>{start}</b></span>
				{#if !experiment}
					{#if goal.via}<span>★ {ui.via} <b>{goal.via}</b></span>{/if}
					<span>✿ {ui.end} <b>{goal.end}</b></span>
				{/if}
			</div>
			<div class="trail" aria-hidden="true">
				{#each Array.from({ length: limit + 1 }, (_, i) => i) as point (point)}
					{@const special = !experiment && (point === goal.end || point === goal.via)}
					<i
						style:left={(point / limit) * 100 + '%'}
						class:past={trace.includes(point)}
						class:special
					>
						{#if special}<span>{point === goal.end ? '✿' : '★'}</span>{/if}
						{#if young || special || point === start || point === limit || (point % 5 === 0 && (experiment || (Math.abs(goal.end - point) > 1 && Math.abs((goal.via ?? -50) - point) > 1)) && Math.abs(start - point) > 1 && limit - point > 1)}
							<b>{point}</b>{/if}
					</i>
				{/each}
				<div class="bug" style:left={(value / limit) * 100 + '%'}>
					{#key step}<svg viewBox="0 0 64 54" class:jump={step > 0}>
							<g stroke="#122444" stroke-width="2.5">
								<ellipse cx="22" cy="36" rx="15" ry="11" fill="#ffda40" />
								<ellipse cx="31" cy="31" rx="9" ry="10" fill="#a45727" />
								<path
									d="M29 26C1 28 2 6 13 9Q24 10 29 26M30 26Q22 1 36 4Q48 7 30 26"
									fill="#b9fff4"
								/>
								<path d="M44 21Q39 9 44 8M49 22Q51 11 57 13" fill="none" stroke="#ffe38b" />
								<circle cx="45" cy="28" r="13" fill="#442437" /><ellipse
									cx="49"
									cy="25"
									rx="4"
									ry="6"
									fill="white"
									stroke="none"
								/>
								<path d="M42 33q4 5 9 0" fill="none" stroke="#ffb57d" />
							</g>
						</svg>{/key}
				</div>
			</div>
		{:else}
			{#if !experiment}
				<div class="mission">
					<span>
						{ui.pattern}
						{#each Array.from(rhythm.pattern) as bit, i (i)}<b
								aria-label={bit === '1' ? ui.on : bit === '0' ? ui.off : ui.any}
								role="img"
							>
								{bit === '1' ? '★' : bit === '0' ? '○' : '?'}
							</b>{/each}
					</span>
					<span>{ui.loops} <b>{loops}</b></span><span>{ui.flashes} <b>{rhythm.total}</b></span>
				</div>
			{/if}
			<div class="lamps">
				{#each Array.from(pattern) as bit, i (i)}
					<button
						type="button"
						class:current={step > 0 && (step - 1) % pattern.length === i}
						disabled={locked}
						aria-pressed={bit === '1'}
						aria-label={ui.beat + ' ' + (i + 1)}
						onclick={() => {
							change();
							bits[i] = !bits[i];
						}}
					>
						<span>{bit === '1' ? '★' : '○'}</span>{i + 1}
					</button>
				{/each}
			</div>
		{/if}
		<div class="readout">
			{flight ? ui.position : ui.flashes} <b>{value}</b>
			<span>{flight ? ui.jumps : ui.beat} {step}/{frames.length}</span>
		</div>
	</div>
	{#if flight}
		<div class="settings">
			{@render adjust(ui.jumps, jumps, 5, (n) => (jumps = n))}
			{#if !young}{@render adjust(ui.stride, stride, 4, (n) => (stride = n))}{/if}
		</div>
	{:else if experiment}
		{@render adjust(ui.loops, repeats, 4, (n) => (repeats = n))}
	{/if}
	<div class="outcome" aria-live="polite">
		{#if result}
			<strong>
				{flight
					? path.join(' → ')
					: pattern.replaceAll('1', '★').replaceAll('0', '○') + ' × ' + loops + ' = ' + value}
			</strong>
			{#if !experiment}<span lang={language}>{copy[result]}</span>{/if}
			{#if experiment && onrecord && slots.length}
				<div class="settings">
					{#each slots as slot, i (i)}
						<button
							class="record"
							type="button"
							disabled={saving || !slot}
							onclick={() => onrecord?.(i, value)}
						>
							{ui.record} · {slot || (i ? 'B' : 'A') + ' ✓'}
						</button>
					{/each}
				</div>
			{/if}
		{/if}
	</div>
	{#if experiment || result !== 'win'}
		<button type="button" class="run" disabled={running} onclick={run}>
			<Icon name={flight ? 'arrow' : 'spark'} size={20} />{flight ? ui.fly : ui.play}
		</button>
	{/if}
</div>

<style>
	.board {
		container-type: inline-size;
		display: grid;
		gap: 14px;
		color: #153245;
		font-size: 0.95rem;
		min-width: 0;
	}
	.brief {
		margin: 0;
		line-height: 1.55;
	}
	.water {
		position: relative;
		background-size: cover;
		background-position: 50% 70%;
		border-radius: 18px;
		border: 2px solid #142d48;
		overflow: hidden;
		color: #fff4d2;
	}
	.mission,
	.readout,
	.settings,
	.lamps,
	.dial div,
	.run {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: 8px;
	}
	.mission {
		padding: 10px 6px 0;
		font: 800 0.85rem/1.3 var(--font-display);
	}
	.mission span {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		padding: 4px 10px;
		background: #102842ed;
		border-radius: 12px;
	}
	.mission b,
	.readout b {
		font-size: 1.07rem;
		color: #ffd664;
	}
	.readout {
		justify-content: flex-start;
		background: #0b223fe6;
		font-weight: 650;
		font-size: 0.84rem;
		padding: 8px 15px;
	}
	.readout span {
		margin-left: auto;
	}
	.trail {
		position: relative;
		margin: 96px 8% 45px;
		height: 4px;
		background: #ffecbe;
		border-radius: 6px;
		box-shadow: 0 2px #122444;
	}
	.trail i {
		position: absolute;
		top: 50%;
		translate: -50% -50%;
		width: 7px;
		aspect-ratio: 1;
		border-radius: 50%;
		background: #ffedbb;
		box-shadow: 0 0 0 1px #163549;
		font-style: normal;
	}
	.trail .past {
		background: #64ffcb;
		box-shadow:
			0 0 0 2px #103d4e,
			0 0 10px 3px #23ffda;
	}
	.trail .special {
		background: #ffb847;
	}
	.trail i span,
	.trail i b {
		position: absolute;
		left: 50%;
		translate: -50% 0;
	}
	.trail i span {
		font-size: 1.4rem;
		bottom: 3px;
		color: #ffdd6e;
		filter: drop-shadow(0 1px 2px #180728);
	}
	.trail i b {
		padding: 1px 3px;
		border-radius: 6px;
		background: #0c243a;
		top: 12px;
		font-size: 0.8rem;
	}
	.bug {
		position: absolute;
		width: clamp(35px, 10%, 55px);
		bottom: 24px;
		translate: -50% 0;
		filter: drop-shadow(-4px 3px 7px #ffc234);
	}
	.bug svg {
		display: block;
		width: 100%;
	}
	.lamps {
		min-height: 110px;
		gap: clamp(2px, 2cqw, 20px);
		padding: 10px 0;
	}
	button {
		border: none;
		cursor: pointer;
		font: 800 0.95rem/1.3 var(--font-display);
	}
	button:disabled {
		cursor: default;
	}
	button:focus-visible {
		outline: 3px solid #ef972a;
		outline-offset: 3px;
	}
	.lamps button {
		opacity: 1;
		width: clamp(38px, 17%, 58px);
		border-radius: 13px;
		background: #092540bf;
		color: #fff4d5;
		padding: 6px 2px;
		display: grid;
		justify-items: center;
		gap: 5px;
	}
	.lamps button span {
		width: 82%;
		display: grid;
		place-items: center;
		border-radius: 46%;
		aspect-ratio: 0.86;
		font-size: 1.32rem;
		background: #204862;
		border: 2px solid #9bdddf;
		box-shadow:
			0 -4px #10263e,
			0 4px #10263e;
	}
	.lamps [aria-pressed='true'] span {
		background: radial-gradient(#fff7ac, #ffa02c);
		color: #893e17;
		border-color: #ffc059;
		box-shadow: 0 0 16px #ff941ebb;
	}
	.lamps .current {
		outline: 3px solid #aaffee;
	}
	.lamps .current[aria-pressed='true'] span {
		box-shadow: 0 0 24px 8px #fff594;
	}
	.settings {
		gap: 16px;
	}
	.record {
		padding: 9px 13px;
		background: #174554;
		color: white;
		border-radius: 12px;
		min-height: 44px;
	}
	.record:disabled {
		opacity: 0.55;
	}
	.dial {
		display: grid;
		justify-items: center;
		gap: 5px;
		font-weight: 650;
		font-size: 0.85rem;
	}
	.dial button {
		width: 44px;
		height: 44px;
		font-size: 1.3rem;
		background: #164551;
		color: white;
		border-radius: 14px;
		box-shadow: 0 3px #0e2d38;
	}
	.dial button:disabled {
		opacity: 0.52;
	}
	.dial strong {
		min-width: 22px;
		text-align: center;
		font-size: 1.14rem;
	}
	.outcome {
		display: grid;
		gap: 4px;
		text-align: center;
		line-height: 1.4;
	}
	.outcome:empty {
		display: none;
	}
	.run {
		justify-self: center;
		min-height: 46px;
		background: #ffcf61;
		color: #10273d;
		box-shadow: 0 4px #b15d25;
		padding: 10px 28px;
		border-radius: 24px;
		margin-bottom: 5px;
	}
	.run:disabled {
		opacity: 0.65;
	}
	@media (prefers-reduced-motion: no-preference) {
		.bug {
			transition: left 0.44s linear;
		}
		.jump {
			animation: arc 0.44s ease-in-out;
		}
		.current span {
			animation: swing 0.31s ease-out;
		}
		button:active:enabled {
			transform: translateY(2px);
		}
		@keyframes arc {
			50% {
				transform: translateY(-56%) rotate(-12deg);
			}
		}
		@keyframes swing {
			50% {
				transform: rotate(12deg) scale(1.09);
			}
		}
	}
	@container (max-width:350px) {
		.settings {
			gap: 8px;
		}
		.dial div {
			gap: 3px;
		}
		.trail i b {
			font-size: 0.68rem;
		}
		.mission {
			gap: 3px;
		}
		.mission span {
			padding: 4px 6px;
		}
	}
</style>
