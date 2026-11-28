<script lang="ts">
	import { tick } from 'svelte';
	import type { PuzzleProps } from '#lib/learning/field-puzzles';
	import { numberPress } from '#lib/learning/sky-patterns';
	import { skyPatternLabels } from '#lib/i18n/sky-patterns';

	let { locale, level, round, solved, finish }: Omit<PuzzleProps, 'labels'> = $props();
	let labels = $derived(skyPatternLabels[locale]);
	let press = $derived(numberPress(level, round));
	let count = $state(0);
	let answer = $state('');
	let mistake = $state(false);
	let field = $state<HTMLInputElement>();
	let reading = $derived(press.tests[count]);

	async function check(event: SubmitEvent) {
		event.preventDefault();
		if (solved || !reading || !answer.trim()) return;
		mistake = !/^\d+$/.test(answer.trim()) || Number(answer.trim()) !== reading.answer;
		if (mistake) {
			field?.focus();
			field?.select();
			return;
		}
		count++;
		answer = '';
		if (count === press.tests.length) finish();
		else {
			await tick();
			field?.focus();
		}
	}
</script>

<div class="number-press" data-number-press>
	<div class="case-top">
		<strong>{labels.strips}</strong>
		<svg viewBox="0 0 59 28" width="59" height="28" aria-hidden="true">
			{#each level === 2 ? [15, 40] : [40] as x (x)}
				<g transform={'translate(' + x + ' 14)'}>
					<g class="wheel" style:--turn={count * (x === 15 ? 42 : -42) + 'deg'}>
						<circle r="9" fill="none" stroke="#bfa76e" stroke-width="5" />
						{#each [0, 45, 90, 135] as angle (angle)}
							<path
								d="M0 -13v4 M0 9v4"
								transform={'rotate(' + angle + ')'}
								stroke="#dbc384"
								stroke-width="4"
							/>
						{/each}
						<circle r="3" fill="#e6ce96" />
					</g>
				</g>
			{/each}
		</svg>
	</div>
	<div class="samples" role="group" aria-label={labels.strips}>
		{#each press.samples as sample (sample.input)}
			<div class="strip" data-test-strip>
				<span class="sr-only">{labels.input}</span>
				<b>{sample.input}</b>
				<i aria-hidden="true">↓</i>
				<span class="sr-only">{labels.output}</span>
				<strong>{sample.output}</strong>
			</div>
		{/each}
	</div>
	{#if reading}
		<form onsubmit={check}>
			<div class="count">
				<b>{labels.reading}</b> <span>{count + 1} / {press.tests.length}</span>
			</div>
			<div class="test">
				<div class="value">
					<span>{labels.input}</span>
					{#if reading.inverse}
						<input
							aria-label={labels.input}
							aria-invalid={mistake}
							bind:this={field}
							bind:value={answer}
							data-machine-answer
							inputmode="numeric"
							type="text"
							maxlength="3"
							autocomplete="off"
							required
							placeholder="?"
						/>
					{:else}<strong>{reading.input}</strong>{/if}
				</div>
				<b class="arrow" aria-hidden="true">→</b>
				<div class="value">
					<span>{labels.output}</span>
					{#if reading.inverse}
						<strong>{reading.output}</strong>
					{:else}
						<input
							aria-label={labels.output}
							aria-invalid={mistake}
							bind:this={field}
							bind:value={answer}
							data-machine-answer
							inputmode="numeric"
							type="text"
							maxlength="3"
							autocomplete="off"
							required
							placeholder="?"
						/>
					{/if}
				</div>
				<button type="submit">{labels.check}</button>
			</div>
		</form>
	{:else}
		<div class="rule">
			<strong>{labels.rule}</strong><span>
				{labels.input}
				{press.factor === 1 ? '' : '× ' + press.factor}
				{press.offset > 0
					? '+ ' + press.offset
					: press.offset < 0
						? '− ' + Math.abs(press.offset)
						: ''} = {labels.output}
			</span>
		</div>
	{/if}
</div>
<p class="field-feedback" role="status">
	{#if mistake && reading}{reading.inverse ? labels.reverseRetry : labels.forwardRetry}
	{:else if count > 0 && reading}{labels.recorded}
		{labels.reading}
		{count + 1} / {press.tests.length}{/if}
</p>

<style>
	.number-press {
		background: #294942;
		color: #f5ebcb;
		border: 1px solid #3b6354;
		border-radius: 15px;
		overflow: hidden;
	}
	.case-top,
	.count {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}
	.case-top {
		background: #1a3736;
		padding: 7px 15px;
		font-size: 0.88rem;
	}
	.wheel {
		transform: rotate(var(--turn));
	}
	.samples {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(8px, 3vw, 20px);
		padding: 12px clamp(12px, 6%, 38px) 18px;
		background:
			linear-gradient(#122c2a 0 4px, transparent 4px),
			repeating-linear-gradient(90deg, #315248 0 3px, transparent 3px 16px);
	}
	.strip {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 1px;
		background: #f7e9c8;
		color: #3d3223;
		border-top: 4px solid #b8965b;
		border-radius: 2px;
		padding: 4px 0 9px;
		font-variant-numeric: tabular-nums;
		box-shadow: 2px 4px 0 #153430;
	}
	.strip::after {
		content: '';
		position: absolute;
		bottom: -3px;
		left: 0;
		right: 0;
		height: 4px;
		background:
			linear-gradient(135deg, #f7e9c8 25%, transparent 26%) 0 0/8px 8px,
			linear-gradient(225deg, #f7e9c8 25%, transparent 26%) 0 0/8px 8px;
	}
	.strip i {
		font:
			normal 0.85rem/1 system-ui,
			sans-serif;
		color: #5e6657;
	}
	.strip strong {
		font-size: 1.25rem;
		color: #574019;
	}
	form,
	.rule {
		padding: 10px 14px 16px;
		background: #e8d3a3;
		color: #342d22;
	}
	.count {
		font-size: 0.83rem;
		margin-bottom: 9px;
	}
	.test {
		display: flex;
		flex-wrap: wrap;
		gap: 7px;
		align-items: end;
	}
	.value {
		display: grid;
		min-width: 52px;
		flex: 1;
		gap: 3px;
	}
	.value span {
		font-size: 0.78rem;
		font-weight: 650;
	}
	.value strong,
	input {
		display: grid;
		align-content: center;
		text-align: center;
		width: 100%;
		min-width: 0;
		height: 44px;
		border: 1px solid #a68c60;
		border-radius: 6px;
		background: #f8edcf;
		color: #342b21;
		font:
			700 1.18rem/1.2 system-ui,
			sans-serif;
	}
	input {
		box-sizing: border-box;
		padding: 0 3px;
		border: 2px solid #30675a;
		background: #fffbed;
	}
	input[aria-invalid='true'] {
		border-color: #913f2b;
	}
	input:focus-visible {
		outline: 3px solid #106c91;
		outline-offset: 2px;
	}
	.arrow {
		align-self: end;
		display: grid;
		place-content: center;
		height: 44px;
		color: #625735;
	}
	.test button {
		min-height: 44px;
		padding: 6px 12px;
		border: 1px solid #1b3b33;
		border-radius: 7px;
		color: #fffae8;
		background: #265341;
		font-weight: 700;
	}
	.rule {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 10px;
	}
	@media (prefers-reduced-motion: no-preference) {
		.wheel {
			transition: transform 440ms ease-out;
		}
	}
</style>
