<script lang="ts">
	import { getMessages } from '#lib/i18n/index';
	import type { AgeBand, Locale } from '#lib/types';
	let { locale, band, visible }: { locale: Locale; band: AgeBand; visible: boolean } = $props();
	let m = $derived(getMessages(locale));
	let values = $state<(number | undefined)[][]>([[], []]);
	const names = ['A', 'B'];
	let trials = $derived(band === '4-6' ? [0] : [0, 1, 2]);
	let format = $derived(new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }));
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
</script>

<details hidden={!visible}>
	<summary>{m.compareTrials}</summary>
	<p>{m.trialNote}</p>
	{#each names as name, index (name)}
		<div class="series" class:second={index === 1}>
			<strong>{name}</strong>
			<div class="measurements">
				{#each trials as i (i)}
					<label>
						<span>{m.trial} {i + 1}</span>
						<input
							type="number"
							step="any"
							min="0"
							max="9999"
							inputmode="decimal"
							aria-label={`${name} · ${m.trial} ${i + 1}`}
							bind:value={values[index][i]}
						/>
						<span class="track" aria-hidden="true">
							<span
								style:width={`${max && valid(values[index][i]) ? (100 * (values[index][i] ?? 0)) / max : 0}%`}
							></span>
						</span>
					</label>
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
	{/if}
	<button type="button" class="text-link" onclick={() => (values = [[], []])}>
		{m.resetTrials}
	</button>
</details>

<style>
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
	output {
		display: block;
		font-weight: 650;
	}
	button {
		border: 0;
		background: none;
		margin-top: 12px;
		padding: 6px 0;
		cursor: pointer;
	}
</style>
