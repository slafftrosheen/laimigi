<script lang="ts">
	import { formatMessage } from '#lib/i18n/index';
	import { gardenBalanceLabels } from '#lib/i18n/garden-balance';
	import { leverTrial, moment, pouchTrial } from '#lib/learning/garden-balance';
	import type { PuzzleProps } from '#lib/learning/field-puzzles';

	let { locale, level, round, solved, finish }: Omit<PuzzleProps, 'labels'> = $props();
	let t = $derived(gardenBalanceLabels[locale]);
	let pouch = $derived(pouchTrial(round));
	let lever = $derived(leverTrial(round));
	let chosen = $state<number[]>([]);
	let notches = $state([0, 0]);
	let message = $state<'heavy' | 'lightMass' | 'torqueLow' | 'torqueHigh' | 'shared' | undefined>();
	let tilt = $state(0);
	let rightLoads = $derived(lever.masses.map((mass, i) => ({ mass, notch: notches[i] })));
	let ready = $derived(level === 1 ? chosen.length === 2 : notches.every((n) => n > 0));
	function resetReading() {
		message = undefined;
		tilt = 0;
	}
	function pick(mass: number) {
		if (solved) return;
		chosen = chosen.includes(mass) ? chosen.filter((n) => n !== mass) : [...chosen.slice(-1), mass];
		resetReading();
	}
	function hang(load: number, notch: number) {
		if (solved) return;
		notches[load] = notch;
		resetReading();
	}
	function test() {
		if (!ready || solved) return;
		if (level > 1 && notches[0] === notches[1]) {
			message = 'shared';
			return;
		}
		const delta =
			level === 1
				? chosen.reduce((sum, n) => sum + n, 0) - pouch.target
				: moment(rightLoads) - moment(lever.left);
		tilt = Math.max(-10, Math.min(10, delta * 2));
		if (delta === 0) {
			message = undefined;
			finish();
			return;
		}
		message =
			level === 1 ? (delta > 0 ? 'heavy' : 'lightMass') : delta > 0 ? 'torqueHigh' : 'torqueLow';
	}
</script>

{#snippet sack()}
	<svg class="sack" viewBox="0 0 32 36" role="img" aria-label={t.pouch}>
		<path
			d="M9 3q6 2 14 0l-4 8q9 7 10 15 0 7-13 7S3 31 3 26q0-8 10-15Z"
			fill="#c79a62"
			stroke="#785035"
			stroke-width="1.5"
		/>
		<path d="M12 11h9m-10 3 8-2" fill="none" stroke="#673f2e" stroke-width="2.3" />
		<path
			d="M16 28v-8m0 5q-5-1-5-5 5 0 5 5m1-4q0-4 5-5-1 6-5 5"
			fill="#4b6850"
			stroke="#4b6850"
			stroke-linecap="round"
		/>
	</svg>
{/snippet}

<div class="scale" data-balance-trial>
	{#if level === 1}
		<div class="sample">
			<strong>{t.clue}</strong>
			<div class="equation">
				{@render sack()}{@render sack()} <span>+</span> <b>{pouch.clueWeight} {t.grams}</b>
				<span>=</span> <b>{pouch.clueTotal} {t.grams}</b>
			</div>
		</div>
		<p class="load-label">{t.find}</p>
		<div class="second-scale">
			<div class="pans" style:transform={'rotate(' + tilt + 'deg)'}>
				<div class="equation pan" role="group" aria-label={t.left}>
					{@render sack()} <span>+</span> <b>{pouch.extra} {t.grams}</b>
				</div>
				<div class="equation pan" role="group" aria-label={t.right}>
					{#each chosen as mass, i (mass)}{#if i}<span>+</span>{/if}<b>
							{mass}
							{t.grams}
						</b>{:else}<span>–</span>{/each}
				</div>
			</div>
		</div>
		<fieldset>
			<legend>{t.choose} · {chosen.length}/2</legend>
			<div class="rack">
				{#each pouch.weights as mass (mass)}
					<button
						type="button"
						class="weight"
						data-mass={mass}
						aria-pressed={chosen.includes(mass)}
						disabled={solved}
						onclick={() => pick(mass)}
					>
						{mass}
						{t.grams}
					</button>
				{/each}
			</div>
		</fieldset>
	{:else}
		<div class="key">{t.leverKey}</div>
		<svg class="lever" viewBox="0 0 280 88" role="img" aria-label={t.scale}>
			<path d="M125 81l15-38 15 38Z" fill="#c69055" stroke="#7d5439" stroke-width="2" />
			<g class="beam" style:transform={'rotate(' + tilt + 'deg)'}>
				<path d="M16 34H264" stroke="#b58154" stroke-width="9" stroke-linecap="round" />
				{#each [-1, 1] as side (side)}
					{#each [1, 2, 3, 4] as notch (notch)}
						{@const x = 140 + side * notch * 28}
						<path d={'M' + x + ' 32v10'} stroke="#66513d" stroke-width="2" />
						<text {x} y="25" text-anchor="middle" fill="#e8e4c2" font-size="12">{notch}</text>
					{/each}
					{#each side === -1 ? lever.left : rightLoads as load, i (i)}
						{#if load.notch > 0}
							{@const x = 140 + side * load.notch * 28}
							<g
								transform={'translate(' +
									x +
									' ' +
									(side === 1 && i === 1 && notches[0] === notches[1] ? 19 : 0) +
									')'}
							>
								<path d="M0 39v10" stroke="#cfbd88" stroke-width="2" />
								<rect
									x="-12"
									y="49"
									width="24"
									height="19"
									rx="4"
									fill={side === -1 ? '#ebc77e' : '#a8d0b4'}
								/>
								<text
									x="0"
									y="63"
									text-anchor="middle"
									fill="#273e36"
									font-weight="700"
									font-size="12"
								>
									{load.mass}
								</text>
							</g>
						{/if}
					{/each}
				{/each}
				<circle cx="140" cy="34" r="4" fill="#efc989" />
			</g>
		</svg>
		<p class="fixed">
			<b>{t.fixed}.</b>
			{lever.left.map((load) => formatMessage(t.fixedLoad, load)).join(' · ')}
		</p>
		{#each lever.masses as mass, i (i)}
			<fieldset>
				<legend>{formatMessage(t.hang, { mass })}</legend>
				<div class="rack">
					{#each [1, 2, 3, 4] as notch (notch)}
						<button
							type="button"
							data-load={i}
							data-notch={notch}
							aria-pressed={notches[i] === notch}
							aria-label={formatMessage(t.notch, { notch })}
							disabled={solved}
							onclick={() => hang(i, notch)}
						>
							{notch}
						</button>
					{/each}
				</div>
			</fieldset>
		{/each}
	{/if}
	<button
		type="button"
		class="field-action"
		data-check-balance
		disabled={!ready || solved}
		onclick={test}
	>
		{t.test}
	</button>
	<p role="status" class="reading" data-balance-feedback>{message ? t[message] : ''}</p>
</div>

<style>
	.scale {
		background: radial-gradient(ellipse at 20% 0%, #466a56, #28443e 68%);
		color: #ffefd0;
		padding: clamp(10px, 3%, 17px);
		border: 1px solid #516756;
		border-radius: 15px;
	}
	.sample {
		padding: 8px 11px;
		border: 1px solid #a1a886;
		border-radius: 8px;
		background: #eee7c9;
		color: #344b3b;
	}
	.sample strong,
	.load-label,
	.fixed b,
	legend {
		font-size: 0.83rem;
	}
	.equation {
		display: flex;
		align-items: center;
		gap: clamp(3px, 1.3vw, 8px);
		flex-wrap: wrap;
		font-variant-numeric: tabular-nums;
	}
	.equation span {
		color: inherit;
		font-weight: bold;
	}
	.sack {
		width: 28px;
		height: 34px;
	}
	.load-label {
		font-weight: 700;
		margin: 12px 0 2px;
	}
	.second-scale {
		padding: 5px 8px 0;
	}
	.second-scale::after {
		content: '';
		display: block;
		margin: 0 auto;
		width: 0;
		height: 0;
		border-left: 9px solid transparent;
		border-right: 9px solid transparent;
		border-bottom: 13px solid #c69055;
	}
	.pans {
		display: flex;
		justify-content: space-between;
		align-items: end;
		border-bottom: 3px solid #c69055;
		transform-origin: 50% 100%;
	}
	.pan {
		justify-content: center;
		min-width: 40%;
		min-height: 44px;
		border-radius: 4px 4px 10px 10px;
		border-bottom: 3px solid #b39e70;
	}
	fieldset {
		border: 0;
		padding: 0;
		margin: 8px 0 11px;
		min-width: 0;
	}
	legend {
		font-weight: bold;
		padding: 0;
		margin-bottom: 4px;
	}
	.rack {
		display: flex;
		align-items: stretch;
		gap: 5px;
		flex-wrap: wrap;
	}
	.rack button {
		min-height: 44px;
		min-width: 44px;
		border-radius: 7px;
		border: 1px solid #b2bba2;
		background: #e4e5ca;
		color: #203a32;
		font-weight: 750;
		padding: 3px 7px;
		font-variant-numeric: tabular-nums;
	}
	.rack .weight {
		border-radius: 13px 13px 6px 6px;
		border-bottom: 4px solid #b1a681;
	}
	.rack button[aria-pressed='true'] {
		background: #ffd789;
		border-color: #dcaf62;
		box-shadow: inset 0 0 0 2px #756138;
	}
	.key {
		color: #f4e8bb;
		font-weight: 700;
		font-size: 0.86rem;
	}
	.lever {
		width: min(100%, 410px);
		display: block;
		margin: 0 auto;
		overflow: visible;
	}
	.beam {
		transform-origin: 140px 34px;
	}
	.fixed,
	.reading {
		margin: 0.4rem 0;
		font-size: 0.84rem;
		line-height: 1.4;
	}
	.reading {
		color: #ffdf9f;
	}
	.reading:empty {
		margin: 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		.beam,
		.pans {
			transition: transform 0.35s ease-out;
		}
	}
</style>
