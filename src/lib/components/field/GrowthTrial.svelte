<script lang="ts">
	import { tick } from 'svelte';
	import type { PuzzleProps } from '#lib/learning/field-puzzles';
	import { growthEvidence, growthTrial } from '#lib/learning/garden-balance';
	import { gardenBalanceLabels } from '#lib/i18n/garden-balance';

	let { locale, level, round, solved, finish }: Omit<PuzzleProps, 'labels'> = $props();
	const id = $props.id();
	let t = $derived(gardenBalanceLabels[locale]);
	let trial = $derived(growthTrial(level, round));
	let selected = $state<string[]>([]);
	let measured = $state<number>();
	let mistake = $state<'lookAgain' | 'matchWater' | 'matchLight' | 'recalc' | undefined>();
	let question = $state<HTMLHeadingElement>();
	let needed = $derived(level === 1 ? 1 : 2);
	function pick(tray: string) {
		if (measured !== undefined || solved) return;
		selected = selected.includes(tray)
			? selected.filter((id) => id !== tray)
			: needed === 1
				? [tray]
				: [...selected.slice(-1), tray];
		mistake = undefined;
	}
	async function check() {
		if (solved || selected.length !== needed || measured !== undefined) return;
		const value = growthEvidence(level, trial.trays, selected, trial.factor);
		if (value === undefined) {
			mistake = level === 1 ? 'lookAgain' : trial.factor === 'light' ? 'matchWater' : 'matchLight';
			return;
		}
		measured = value;
		mistake = undefined;
		await tick();
		question?.focus({ preventScroll: true });
	}
	function calculate(value: number) {
		if (measured === undefined || solved) return;
		if (value !== measured) {
			mistake = 'recalc';
			return;
		}
		mistake = undefined;
		finish();
	}
</script>

<div class="notebook" data-growth-trial>
	<div class="binding" aria-hidden="true"><i></i><i></i><i></i></div>
	<table>
		<caption>{t.week}</caption>
		<thead>
			<tr>
				<th scope="col">{t.tray}</th>
				{#if level === 1}
					<th scope="col">{t.start}</th><th scope="col">{t.end}</th>
				{:else}
					<th scope="col">{t.light}</th><th scope="col">{t.water}</th><th scope="col">{t.gain}</th>
				{/if}
			</tr>
		</thead>
		<tbody>
			{#each trial.trays as tray (tray.id)}
				<tr class:chosen={selected.includes(tray.id)}>
					<th scope="row">
						<button
							type="button"
							data-tray={tray.id}
							aria-label={t.tray + ' ' + tray.id}
							aria-pressed={selected.includes(tray.id)}
							disabled={solved || measured !== undefined}
							onclick={() => pick(tray.id)}
						>
							<span>{tray.id}</span>
						</button>
					</th>
					{#if level === 1}
						{#each [tray.start, tray.end] as height, index (index)}
							<td>
								{height}
								{t.cm}<span class="ruler" aria-hidden="true">
									<i style:width={height * 5 + '%'}></i>
								</span>
							</td>
						{/each}
					{:else}
						<td>{tray.light} {t.hours}</td><td>{tray.water} {t.ml}</td><td>
							{tray.end - tray.start}
							{t.cm}
						</td>
					{/if}
				</tr>
			{/each}
		</tbody>
	</table>
	{#if measured === undefined}
		<p class="prompt">
			{level === 1 ? t.compare : trial.factor === 'light' ? t.lightTest : t.waterTest}
		</p>
		<button
			type="button"
			class="field-action"
			data-check-trays
			onclick={check}
			disabled={selected.length !== needed || solved}
		>
			{t.check} · {selected.length}/{needed}
		</button>
	{:else}
		<h4 tabindex="-1" bind:this={question} id={id + '-question'}>
			{level === 1 ? t.size : t.difference}
		</h4>
		<div class="choices" role="group" aria-labelledby={id + '-question'}>
			{#each trial.choices as gain (gain)}
				<button type="button" data-gain={gain} disabled={solved} onclick={() => calculate(gain)}>
					{gain}
					{t.cm}
				</button>
			{/each}
		</div>
	{/if}
	<p class="note" role="status" data-growth-feedback>{mistake ? t[mistake] : ''}</p>
</div>

<style>
	.notebook {
		position: relative;
		padding: 18px clamp(9px, 3%, 20px) 14px;
		border: 1px solid #9caa86;
		border-radius: 7px 17px 17px 7px;
		color: #273e32;
		background: linear-gradient(94deg, #d8d5b4, #fbf5df 5%, #f5edd4);
		box-shadow: inset 5px 0 #899881;
	}
	.binding {
		position: absolute;
		inset: 6px 16% auto;
		display: flex;
		justify-content: space-between;
	}
	.binding i {
		border-radius: 3px;
		height: 5px;
		width: 15px;
		background: #80917b;
		box-shadow: inset 0 2px 2px #44594a;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
		text-align: center;
	}
	caption {
		font:
			700 1.13rem/1.3 Georgia,
			serif;
		padding: 4px 0 9px;
	}
	thead {
		color: #526346;
	}
	th,
	td {
		padding: 3px 2px;
	}
	thead th {
		font-size: 0.79rem;
		overflow-wrap: anywhere;
	}
	tbody tr {
		border-top: 1px solid #b9c4a7;
	}
	td {
		font-weight: 650;
		font-size: 0.92rem;
	}
	.ruler {
		display: block;
		margin: 3px auto 0;
		width: min(84%, 72px);
		height: 4px;
		border-radius: 3px;
		background: repeating-linear-gradient(90deg, #c0c7a7 0 1px, transparent 1px 10%), #dce0c4;
	}
	.ruler i {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: #638569;
	}
	tbody th {
		width: 22%;
	}
	tr.chosen {
		background: #d3e3bf;
	}
	th button {
		min-height: 44px;
		min-width: 44px;
		padding: 3px;
		border: 0;
		background: transparent;
		color: inherit;
	}
	th button span {
		display: inline-grid;
		place-items: center;
		box-sizing: border-box;
		width: 30px;
		height: 30px;
		border-radius: 5px 12px 5px 12px;
		border: 1px solid #869b77;
		background: #edeed6;
		font-weight: 750;
	}
	th button[aria-pressed='true'] span {
		background: #315c48;
		color: #fff9e1;
		border-color: #315c48;
		box-shadow: 0 2px 2px #263a3524;
	}
	th button:disabled {
		opacity: 1;
	}
	.prompt,
	h4 {
		margin: 0.75rem 0 0.5rem;
		font-size: 0.92rem;
		font-weight: 700;
		line-height: 1.42;
	}
	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.choices button {
		min-height: 44px;
		padding: 5px 10px;
		background: #f6ecc6;
		border: 1px solid #8a9172;
		border-bottom-width: 3px;
		color: #213b30;
		border-radius: 7px;
		font-weight: 700;
	}
	.note {
		margin: 0.65rem 0 0;
		font-size: 0.86rem;
		line-height: 1.4;
		color: #614322;
	}
	.note:empty {
		margin: 0;
	}
</style>
