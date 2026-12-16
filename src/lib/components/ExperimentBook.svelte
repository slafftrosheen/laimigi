<script lang="ts">
	import StudyIcon from './StudyIcon.svelte';
	import { resolve } from '$app/paths';
	import { getMessages, type Locale } from '#lib/i18n/index';
	import { trialLabel } from '#lib/learning/grid';
	import type { experimentBook } from '#lib/learning/notebook';
	import MeasurementChart from './MeasurementChart.svelte';
	let {
		entries,
		locale,
		language,
		heroId
	}: {
		entries: ReturnType<typeof experimentBook>;
		locale: Locale;
		language: Locale;
		heroId: string;
	} = $props();
	let m = $derived(getMessages(locale));
	let partial = $state(false);
	let shown = $derived(entries.filter((e) => !partial || e.complete < e.pairs.length));
	let fmt = $derived(new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }));
	let total = $derived(entries.reduce((n, e) => n + e.pairs.length, 0));
	let complete = $derived(entries.reduce((n, e) => n + e.complete, 0));
	let recorded = $derived(entries.reduce((n, e) => n + e.values, 0));
</script>

<section class="notebook panel" aria-label={m.notebook}>
	<h2><StudyIcon kind="book" size={40} /> {m.notebook}</h2>
	{#if entries.length}
		<div class="summary">
			<div>{m.bookSets}<strong>{entries.length}</strong></div>
			<div>{m.bookReadings}<strong>{recorded}</strong></div>
			<div>{m.bookPairs}<strong>{complete} / {total}</strong></div>
		</div>
		<p>{m.bookHint}</p>
		<div class="filters">
			<button type="button" aria-pressed={!partial} onclick={() => (partial = false)}>
				{m.bookAll}
			</button>
			<button type="button" aria-pressed={partial} onclick={() => (partial = true)}>
				{m.bookPartial}
			</button>
		</div>
		{#each shown as row (row.id + row.block)}
			<details>
				<summary>
					<span lang={language}>{row.title}</span>
					<div class="sub">
						<span>{m.stepLabel} {row.index + 1} · {trialLabel(row.unit, m)}</span>
						<span>{m.bookPairs} · {row.complete}/{row.pairs.length}</span>
					</div>
					<div class="meter" aria-hidden="true">
						{#each row.pairs as pair, i (i)}
							<i class:filled={pair.a !== null}></i><i class:filled={pair.b !== null}></i>{/each}
					</div>
				</summary>
				<div class="record">
					<div>
						{#if row.gap !== null && row.meanA !== null && row.meanB !== null}
							<p>{m.bookMean}</p>
							<strong>A · {fmt.format(row.meanA)} &nbsp; B · {fmt.format(row.meanB)}</strong>
							<p>{m.bookGap}</p>
							<strong>
								{fmt.format(row.gap)}
								{row.unit === 'spinner' ? m.spinHits : trialLabel(row.unit, m)}
							</strong>
						{:else}<p>{m.bookUnpaired}</p>{/if}
						<a
							class="text-link"
							href={resolve(`/learn/[lessonId]?hero=${heroId}&experiment=${row.block}`, {
								lessonId: row.id
							})}
						>
							{m.bookReturn} →
						</a>
					</div>
					<MeasurementChart
						{locale}
						{language}
						unit={row.unit}
						options={row.options}
						pairs={row.pairs}
					/>
				</div>
			</details>
		{:else}<p>{m.bookFull}</p>{/each}
	{:else}<p>{m.bookEmpty}</p>{/if}
</section>

<style>
	.notebook {
		background: #fffef9;
		color: var(--ink);
		padding: clamp(14px, 3vw, 26px);
		border: 1px solid var(--line);
		border-radius: 20px;
		margin-top: 18px;
	}
	h2 {
		display: flex;
		align-items: center;
		gap: 12px;
		font-size: 1.26rem;
		margin: 0 0 12px;
	}
	.summary {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 10px;
		align-items: end;
		color: var(--muted);
		font-size: 0.84rem;
	}
	.summary strong {
		display: block;
		color: var(--forest);
		font: 700 1.65rem var(--font-display);
	}
	p,
	.sub {
		color: var(--muted);
		font-size: 0.86rem;
		line-height: 1.55;
		margin: 9px 0;
	}
	.filters,
	.sub,
	.meter {
		display: flex;
		align-items: center;
		gap: 6px;
		flex-wrap: wrap;
	}
	.filters {
		margin: 16px 0;
	}
	button {
		background: #edf1e8;
		border: none;
		cursor: pointer;
		color: var(--forest);
		font: inherit;
		font-size: 0.86rem;
		border-radius: 10px;
		padding: 10px;
	}
	button[aria-pressed='true'] {
		color: white;
		background: #235c4c;
	}
	details {
		border-top: 1px solid var(--line);
	}
	summary {
		padding: 14px 0;
		cursor: pointer;
		color: var(--forest);
		font-weight: 650;
	}
	.sub {
		justify-content: space-between;
		font-weight: 450;
	}
	.meter {
		flex-wrap: nowrap;
		gap: 2px;
	}
	i {
		flex: 1;
		height: 8px;
		background: #dfe6da;
		border-radius: 3px;
	}
	i:nth-child(2n + 3) {
		margin-left: 7px;
	}
	.filled {
		background: #2c755c;
	}
	.record {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
		gap: 10px;
		align-items: center;
	}
	a {
		display: block;
		width: fit-content;
		margin-top: 18px;
	}
	@media (max-width: 680px) {
		.record {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
