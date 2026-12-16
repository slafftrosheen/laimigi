<script lang="ts">
	import { getMessages } from '#lib/i18n/index';
	import type { Locale, ChartOptions, TrialUnit } from '#lib/types';
	import type { pairedReadings } from '#lib/learning/charts';
	import { trialLabel } from '#lib/learning/grid';
	let {
		pairs,
		unit,
		locale,
		language,
		options
	}: {
		pairs: ReturnType<typeof pairedReadings>;
		unit?: TrialUnit;
		locale: Locale;
		language: Locale;
		options: ChartOptions;
	} = $props();
	let m = $derived(getMessages(locale));
	let override = $state<'bars' | 'gap'>();
	let gap = $derived((override ?? options.chart) === 'gap');
	let hasData = $derived(pairs.some((p) => p.a !== null || p.b !== null));
	let hasPair = $derived(pairs.some((p) => p.gap !== null));
	let top = $derived(
		Math.max(0, ...pairs.flatMap((p) => (gap ? [p.gap ?? 0] : [p.a ?? 0, p.b ?? 0]))) || 1
	);
	let format = $derived(new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }));
	let label = $derived(unit === 'spinner' ? m.spinHits : trialLabel(unit, m));
</script>

{#if hasData}
	<figure class="chart" aria-label={m.chartTitle}>
		<figcaption>
			{m.chartTitle}{#if label}<small>{label}</small>{/if}
		</figcaption>
		<div class="switch">
			<button type="button" aria-pressed={!gap} onclick={() => (override = 'bars')}>
				{m.chartBars}
			</button>
			<button type="button" aria-pressed={gap} onclick={() => (override = 'gap')}>
				{m.chartGap}
			</button>
		</div>
		{#if options.labelA || options.labelB}
			<div class="legend" lang={language}>
				<span><b>A</b> {options.labelA}</span><span><b>B</b> {options.labelB}</span>
			</div>
		{/if}
		{#if gap}<p>{hasPair ? m.chartGapHint : m.chartPair}</p>{/if}
		{#if !gap || hasPair}
			<div class="axis" aria-hidden="true">
				<div><span>0</span><span>{format.format(top)}</span></div>
			</div>
			{#each pairs as pair, i (i)}
				<div class="pair">
					{#each gap ? [pair.gap] : [pair.a, pair.b] as n, j (j)}
						<div class="row" class:second={j === 1} class:gap>
							<strong>
								{#if gap}<span class="sr-only">{m.chartGap} </span><span aria-hidden="true">
										Δ
									</span>{:else}{j === 0 ? 'A' : 'B'}{/if}{pairs.length > 1 ? i + 1 : ''}
							</strong>
							<div class="rail" aria-hidden="true">
								{#if n !== null}<div
										class="bar"
										class:zero={n === 0}
										style:width={(n / top) * 100 + '%'}
									></div>{/if}
							</div>
							<span>{n === null ? '—' : format.format(n)}</span>
						</div>
					{/each}
				</div>
			{/each}
			{#if pairs.some((p) => p.a === null || p.b === null)}<p>{m.chartMissing}</p>{/if}
		{/if}
	</figure>
{/if}

<style>
	.chart {
		margin: 12px 0;
		min-width: 0;
		padding: 14px;
		background: #fffef8;
		border: 1px solid #d5dece;
		border-radius: 16px;
		color: #213f36;
		font-size: 0.86rem;
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	figcaption,
	.legend,
	.axis div {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 6px;
		flex-wrap: wrap;
	}
	figcaption {
		font-weight: 750;
		margin-bottom: 10px;
		font-size: 1rem;
	}
	small,
	p {
		font-weight: 500;
		color: #526557;
		font-size: 0.8rem;
		margin: 6px 0 0;
		line-height: 1.45;
	}
	.switch {
		display: flex;
		gap: 3px;
		padding: 3px;
		border-radius: 10px;
		background: #e8eee4;
		margin-bottom: 10px;
	}
	button {
		background: transparent;
		flex: 1;
		min-width: 0;
		min-height: 36px;
		font: inherit;
		font-weight: 650;
		cursor: pointer;
		border: none;
		color: #294c40;
		border-radius: 8px;
		overflow-wrap: anywhere;
	}
	button[aria-pressed='true'] {
		color: white;
		background: #225847;
	}
	.legend {
		justify-content: flex-start;
		column-gap: 18px;
	}
	b,
	.row {
		--color: #29775e;
	}
	.legend span + span b,
	.second {
		--color: #af571d;
	}
	b {
		color: var(--color);
	}
	.axis,
	.row {
		display: grid;
		grid-template-columns: 2em minmax(0, 1fr) 5.2em;
		align-items: center;
		gap: 6px;
	}
	.axis div {
		grid-column: 2;
		font-size: 0.76rem;
		color: #59685c;
		margin-top: 8px;
	}
	.pair {
		padding: 5px 0;
	}
	.pair + .pair {
		border-top: 1px solid #dfe5da;
	}
	.row {
		min-height: 23px;
	}
	.gap {
		--color: #625291;
	}
	strong {
		color: var(--color);
	}
	.row > span {
		text-align: right;
		font-weight: 650;
	}
	.rail {
		background: #e8ede6;
		border-radius: 3px;
		height: 13px;
		position: relative;
	}
	.rail::after {
		content: '';
		position: absolute;
		inset: 0 50% 0 auto;
		border-right: 1px dashed #303b3038;
	}
	.bar {
		height: 100%;
		background: var(--color);
		border-radius: 3px;
	}
	.second .bar {
		background-image: repeating-linear-gradient(120deg, transparent 0 5px, #ffffff40 5px 7px);
	}
	@media (prefers-reduced-motion: no-preference) {
		.bar {
			transition: width 0.25s ease-out;
		}
	}
	.zero {
		border-left: 2px solid var(--color);
	}
</style>
