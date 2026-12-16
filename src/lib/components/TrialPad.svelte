<script lang="ts">
	import { skyText } from '#lib/i18n/sky';
	import SkyBoard from './SkyBoard.svelte';
	import { skyGames, type SkyGame } from '#lib/learning/sky';
	import PondBoard from './PondBoard.svelte';
	import { games, type PondGame } from '#lib/learning/pond';
	import { pondText } from '#lib/i18n/pond';
	import DesignGrid from './DesignGrid.svelte';
	import BalanceBeam from './BalanceBeam.svelte';
	import SpinLab from './SpinLab.svelte';
	import { pairedReadings } from '#lib/learning/charts';
	import MeasurementChart from './MeasurementChart.svelte';
	import type { TrialOptions, ChildProfile } from '#lib/types';
	import { isGrid, trialLabel } from '#lib/learning/grid';
	import { getMessages } from '#lib/i18n/index';
	import { onMount, untrack } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	import type { AgeBand, Locale, TrialUnit, Measurements } from '#lib/types';
	let {
		avatar,
		locale,
		language,
		options,
		band,
		visible,
		unit,
		saved,
		canWrite,
		savingTrials,
		failed,
		busy
	}: {
		avatar?: ChildProfile['avatar'];
		locale: Locale;
		language: Locale;
		options: TrialOptions;
		band: AgeBand;
		visible: boolean;
		unit?: TrialUnit;
		saved?: Measurements;
		canWrite: boolean;
		savingTrials: boolean;
		failed: string;
		busy: boolean;
	} = $props();
	let m = $derived(getMessages(locale));
	let pond = $derived(pondText(locale));
	let tool = $state<PondGame | SkyGame | null>(null);
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});
	const initial = untrack(
		() =>
			saved?.readings.map((n) => (typeof n === 'number' ? n : undefined)) ??
			Array<number | undefined>(band === '4-6' ? 2 : 6).fill(undefined)
	);
	let values = $state<(number | undefined)[][]>([
		initial.slice(0, initial.length / 2),
		initial.slice(initial.length / 2)
	]);
	let designs = $state<(string | null)[]>(
		untrack(() =>
			initial.map((_, i) => {
				const value = saved?.readings[i];
				return typeof value === 'string' ? value : null;
			})
		)
	);
	let usesDesigns = $derived(isGrid(unit) || unit === 'balance' || unit === 'spinner');
	let snapshot = $derived(JSON.stringify(usesDesigns ? designs : values.flat()));
	let dirty = $derived(snapshot !== JSON.stringify(saved?.readings ?? initial));
	let saveButton = $state<HTMLButtonElement>();
	let timer = $state<{ index: number; trial: number; start: number } | null>(null);
	let elapsed = $state(0);
	let counting = $derived(timer !== null);
	function time(index: number, trial: number) {
		if (timer) {
			values[index][trial] = Math.min(
				9999,
				Math.round((performance.now() - timer.start) / 10) / 100
			);
			timer = null;
		} else {
			elapsed = 0;
			timer = { index, trial, start: performance.now() };
		}
	}
	$effect(() => {
		const active = timer;
		if (!active) return;
		if (!visible) {
			timer = null;
			return;
		}
		const handle = setInterval(() => {
			elapsed = (performance.now() - active.start) / 1000;
		}, 100);
		return () => clearInterval(handle);
	});
	$effect(() => {
		if (!visible || !canWrite || busy || savingTrials || !dirty || failed || !saveButton) return;
		const pending = snapshot;
		const button = saveButton;
		const handle = setTimeout(() => {
			if (
				snapshot === pending &&
				button.isConnected &&
				!button.disabled &&
				button.form?.checkValidity()
			)
				button.form.requestSubmit(button);
		}, 1500);
		return () => clearTimeout(handle);
	});
	beforeNavigate(({ cancel, willUnload }) => {
		if (canWrite && (dirty || savingTrials) && (willUnload || !window.confirm(m.unsavedTrials)))
			cancel();
	});
	let label = $derived(trialLabel(unit, m));
	const names = ['A', 'B'];
	let empty = $derived(values.map((row) => row.findIndex((n) => n === undefined || n === null)));
	let slots = $derived(empty.map((i, row) => (i < 0 ? '' : names[row] + (i + 1))));
	let trials = $derived(band === '4-6' ? [0] : [0, 1, 2]);
	let format = $derived(new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }));
	function valid(n: number | undefined): n is number {
		return n !== undefined && Number.isFinite(n) && n >= 0 && n <= 9999;
	}
	let max = $derived(Math.max(0, ...values.flat().filter(valid)));
	let means = $derived(
		values.map((row) =>
			trials.every((i) => valid(row[i]))
				? trials.reduce((sum, i) => sum + (row[i] ?? 0), 0) / trials.length
				: null
		)
	);
	function span(row: (number | undefined)[]) {
		const numbers = row.filter(valid);
		return numbers.length === 3 ? format.format(Math.max(...numbers) - Math.min(...numbers)) : '—';
	}
</script>

{#if visible}<fieldset disabled={busy}>
		<legend class="sr-only">{m.measureTool}</legend>
		<details open={!!saved || !!unit || dirty}>
			<summary>{m.compareTrials}{label ? ' · ' + label : ''}</summary>
			{#if canWrite}<input type="hidden" name="revision" value={saved?.revision ?? 0} />{/if}
			<p>{canWrite ? m.trialNote : m.previewTrials}</p>
			{#if options.labelA || options.labelB}
				<p lang={language} class="names">
					A · {options.labelA || 'A'}<br />B · {options.labelB || 'B'}
				</p>
			{/if}
			{#if unit === 'spinner'}
				<SpinLab {locale} {options} bind:designs />
			{:else if unit === 'balance'}
				<p>{band === '4-6' ? m.beamYoung : m.beamGuide}</p>
				<BalanceBeam {locale} reach={options.reach} bind:designs />
			{:else if isGrid(unit)}
				<DesignGrid {unit} {locale} bind:designs />
			{:else}
				{#if unit === 's'}<p>{m.timerHelp}</p>{/if}
				{#if unit === 'count'}
					<div class="pond-tools" role="group" aria-label={pond.tools}>
						{#each games as game (game)}<button
								disabled={!ready}
								type="button"
								aria-pressed={tool === game}
								onclick={() => (tool = tool === game ? null : game)}
							>
								{pond[game]}
								{#if locale !== language}<small lang={language}>
										{pondText(language)[game]}
									</small>{/if}
							</button>{/each}
					</div>
					<div class="pond-tools" role="group" aria-label={skyText(locale).tools}>
						{#each skyGames as game (game)}<button
								disabled={!ready}
								type="button"
								aria-pressed={tool === game}
								onclick={() => (tool = tool === game ? null : game)}
							>
								{skyText(locale)[game]}{#if locale !== language}<small lang={language}>
										{skyText(language)[game]}
									</small>{/if}
							</button>{/each}
					</div>
					{#if tool}{#key tool}
							{#if tool === 'lift' || tool === 'gears'}<SkyBoard
									{avatar}
									game={tool}
									{locale}
									{language}
									{band}
									experiment
									{slots}
									saving={savingTrials}
									onrecord={(i, value) => {
										if (empty[i] >= 0) values[i][empty[i]] = value;
									}}
								/>{:else}
								<PondBoard
									game={tool}
									{locale}
									{language}
									{band}
									experiment
									{slots}
									saving={savingTrials}
									onrecord={(i, value) => {
										if (empty[i] >= 0) values[i][empty[i]] = value;
									}}
								/>
							{/if}{/key}{/if}
				{/if}
				{#each names as name, index (name)}
					<div class="series" class:second={index === 1}>
						<strong>{name}</strong>
						<div class="measurements">
							{#each trials as i (i)}
								<div class="trial">
									<label>
										<span>{m.trial} {i + 1}</span>
										<input
											type="number"
											readonly={timer?.index === index && timer.trial === i}
											name="reading"
											step={unit === 'count' ? '1' : '0.001'}
											min="0"
											max="9999"
											inputmode="decimal"
											aria-label={`${name} · ${m.trial} ${i + 1}${label ? ' · ' + label : ''}`}
											bind:value={values[index][i]}
										/>
										<span class="track" aria-hidden="true">
											<span
												style:width={`${max && valid(values[index][i]) ? (100 * (values[index][i] ?? 0)) / max : 0}%`}
											></span>
										</span>
									</label>
									{#if unit === 'count'}
										<div class="counter">
											{#each [-1, 1] as delta (delta)}
												<button
													type="button"
													class="instrument"
													aria-label={`${delta === 1 ? m.countPlus : m.countMinus} · ${name} · ${m.trial} ${i + 1}`}
													disabled={delta === 1
														? (values[index][i] ?? 0) >= 9999
														: !(values[index][i] ?? 0)}
													onclick={() =>
														(values[index][i] = Math.max(
															0,
															Math.min(9999, Math.round(values[index][i] ?? 0) + delta)
														))}
												>
													{delta === 1 ? '+' : '−'}
												</button>
											{/each}
										</div>
									{:else if unit === 's'}
										{@const active = timer?.index === index && timer.trial === i}
										<button
											type="button"
											class="instrument"
											class:active
											disabled={counting && !active}
											aria-label={`${active ? m.stopClock : m.startClock} · ${name} · ${m.trial} ${i + 1}`}
											onclick={() => time(index, i)}
										>
											{active ? m.stopClock : m.startClock}
											{#if active}<span>{format.format(Math.floor(elapsed * 10) / 10)} s</span>{/if}
										</button>
									{/if}
								</div>
							{/each}
						</div>
					</div>
				{/each}
				{#if band === '10-12'}
					<output aria-live="polite">
						{m.trialAverage} · A {means[0] === null ? '—' : format.format(means[0])} · B {means[1] ===
						null
							? '—'
							: format.format(means[1])}
					</output>
					<p>{m.trialRange} · A {span(values[0])} · B {span(values[1])} {label}</p>
				{/if}
				{#if means[0] !== null && means[1] !== null && band !== '7-9'}
					<p class="difference">
						{m.differenceTrials} · {format.format(Math.abs(means[0] - means[1]))}
						{label}
					</p>
				{/if}
			{/if}
			<MeasurementChart
				{locale}
				{language}
				{options}
				{unit}
				pairs={pairedReadings(usesDesigns ? designs : values.flat(), unit, options)}
			/>
			{#if canWrite}
				<p role="status">
					{savingTrials
						? m.saving
						: failed === 'conflict'
							? m.trialConflict
							: failed
								? m.trialSaveFailed
								: dirty
									? m.trialsDirty
									: saved
										? m.trialsSaved
										: ''}
				</p>
				<button
					class="btn small secondary"
					type="submit"
					bind:this={saveButton}
					name="intent"
					value="measure"
					disabled={!dirty || savingTrials}
				>
					{m.saveTrials}
				</button>
			{/if}
			{#if !usesDesigns}<button
					type="button"
					class="text-link"
					disabled={counting}
					onclick={() => (values = values.map((row) => row.map(() => undefined)))}
				>
					{m.resetTrials}
				</button>{/if}
		</details>
	</fieldset>{/if}

<style>
	.names {
		font-weight: 650;
		overflow-wrap: anywhere;
		line-height: 1.65;
	}
	.trial {
		min-width: 0;
	}
	.pond-tools {
		display: flex;
		flex-wrap: wrap;
		gap: 7px;
		margin: 12px 0;
	}
	.pond-tools button {
		border: 1px solid #29616c;
		background: #fffdf6;
		color: #184453;
		min-height: 44px;
		font: 700 0.88rem/1.3 var(--font-display);
		padding: 8px 11px;
		border-radius: 13px;
	}
	.pond-tools button[aria-pressed='true'] {
		background: #153b48;
		color: #ffdc81;
	}
	.pond-tools small {
		display: block;
		font: 500 0.76rem/1.35 var(--font-body);
	}
	.instrument {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: 4px;
		width: 100%;
		margin-top: 7px;
		min-height: 42px;
		background: #fffdf6;
		border: 1px solid var(--bar);
		color: var(--bar);
		border-radius: 10px;
		font: inherit;
		font-weight: 650;
		font-size: 0.86rem;
		cursor: pointer;
		padding: 6px;
		overflow-wrap: anywhere;
		font-variant-numeric: tabular-nums;
	}
	.instrument.active,
	.instrument:hover:not(:disabled) {
		background: var(--bar);
		color: white;
	}
	.instrument:disabled {
		opacity: 0.5;
		cursor: default;
	}
	.counter {
		display: flex;
		gap: 6px;
	}
	.counter button {
		font-size: 1.25rem;
	}

	fieldset {
		min-width: 0;
		padding: 0;
		border: 0;
		margin: 0;
	}

	.difference {
		font-weight: 650;
	}
	.btn {
		white-space: normal;
		max-width: 100%;
	}
	details {
		background: var(--paper);
		border: 1px solid #d1c7a2;
		border-radius: 14px;
		padding: 14px;
		margin: 0 0 22px;
		color: var(--forest);
	}
	summary {
		cursor: pointer;
		font-weight: 650;
	}
	p {
		font-size: 0.84rem;
		margin: 10px 0;
	}
	.series {
		display: flex;
		align-items: center;
		gap: 12px;
		margin: 14px 0;
		--bar: #257058;
	}
	.second {
		--bar: #a94c25;
	}
	strong {
		color: var(--bar);
		font-size: 1.2rem;
	}
	.measurements {
		flex: 1;
		min-width: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(88px, 100%), 1fr));
		gap: 10px;
	}
	label {
		display: grid;
		gap: 5px;
		min-width: 0;
		font-size: 0.81rem;
	}
	input {
		width: 100%;
		min-width: 0;
		padding: 9px 5px;
		border: 1px solid #9fae9e;
		border-radius: 7px;
		background: white;
		color: var(--ink);
		font: inherit;
		font-size: 1rem;
	}
	input:invalid {
		border-color: #ad4120;
	}
	.track {
		display: block;
		border-radius: 5px;
		height: 9px;
		background: #e6eadf;
		overflow: hidden;
	}
	.track span {
		display: block;
		height: 100%;
		background: var(--bar);
	}
	@media (prefers-reduced-motion: no-preference) {
		.track span {
			transition: width 0.22s ease-out;
		}
		.instrument {
			transition:
				transform 0.12s,
				background 0.16s;
		}
		.instrument:active:enabled {
			transform: translateY(2px) scale(0.96);
		}
	}
	output {
		display: block;
		font-weight: 650;
	}
	.text-link {
		border: 0;
		background: none;
		margin-top: 12px;
		padding: 6px 0;
		cursor: pointer;
	}
</style>
