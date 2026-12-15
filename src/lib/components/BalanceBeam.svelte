<script lang="ts">
	import { onMount } from 'svelte';
	import { getMessages, type Locale } from '#lib/i18n/index';
	import { factors, moment, tipping } from '#lib/learning/balance';
	let {
		locale,
		designs = $bindable(),
		reach = 5
	}: { locale: Locale; designs: (string | null)[]; reach?: number } = $props();
	let m = $derived(getMessages(locale));
	let half = $derived(designs.length / 2);
	let young = $derived(half === 1);
	let limit = $derived(young ? 1 : reach);
	let active = $state(0);
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});
	let left = $derived(designs[active]);
	let right = $derived(designs[active + half]);
	let slope = $derived(tipping(left, right));
	let result = $derived(
		slope === null ? m.beamChoose : slope === 0 ? m.beamLevel : slope > 0 ? m.beamRight : m.beamLeft
	);
	function update(i: number, mass: number, arm: number) {
		designs[i] = mass + 'x' + arm;
	}
	function copy() {
		designs[active] = designs[active - 1];
		designs[active + half] = designs[active - 1 + half];
	}
</script>

<fieldset disabled={!ready} class="beam">
	<legend class="sr-only">{m.beamTool}</legend>
	{#each designs as design, i (i)}<input type="hidden" name="reading" value={design ?? ''} />{/each}
	{#if !young}
		<div class="trials">
			{#each Array(half).keys() as i (i)}
				<button type="button" aria-pressed={i === active} onclick={() => (active = i)}>
					{m.trial}
					{i + 1}
					<small>
						{designs[i] ? moment(designs[i]!) : '—'} · {designs[i + half]
							? moment(designs[i + half]!)
							: '—'}
					</small>
				</button>
			{/each}
		</div>
	{/if}
	<svg viewBox="0 0 320 144" aria-hidden="true">
		<rect width="320" height="144" rx="14" fill="#ecf1dc" />
		<path d="M0 113 Q48 89 106 118 T226 115 T320 107V144H0Z" fill="#dbe8c7" />
		<ellipse cx="160" cy="133" rx="50" ry="5" fill="#adc09b" />
		<path
			d="M134 132 154 92Q160 81 166 92L186 132Z"
			fill="#bc8039"
			stroke="#794d24"
			stroke-width="2"
		/>
		<g class="lever" style:transform={'rotate(' + (slope ?? 0) * 9 + 'deg)'}>
			<rect x="14" y="89" width="292" height="11" rx="5" fill="#94613f" />
			<rect x="14" y="89" width="292" height="4" rx="2" fill="#d19b54" />
			{#each [left, right] as setting, side (side)}
				{@const sign = side === 0 ? -1 : 1}
				{@const { mass, arm } = factors(setting)}
				{#each Array(limit).keys() as k (k)}
					{@const x = 160 + (sign * (k + 1) * 124) / limit}
					<circle cx={x} cy="95" r="2" fill="#fff3cd" />
					{#if !young}<text {x} y="113" text-anchor="middle" fill="#394b38" font-size="10">
							{k + 1}
						</text>{/if}
				{/each}
				{#if setting}
					<g transform={'translate(' + (160 + (sign * arm * 124) / limit) + ' 89)'}>
						{#each Array(mass).keys() as j (j)}
							<rect
								x="-10"
								y={-9 * (j + 1)}
								width="20"
								height="8"
								rx="2"
								fill={side ? '#b65323' : '#206859'}
							/>
							<path
								d={'M-7 ' + (-9 * (j + 1) + 2) + 'h7'}
								stroke="#ffffff80"
								stroke-linecap="round"
							/>
						{/each}
						<text
							x="0"
							y={-mass * 9 - 5}
							font-size="12"
							font-weight="750"
							text-anchor="middle"
							fill="#273c30"
						>
							{side ? 'B' : 'A'}
						</text>
					</g>
				{/if}
			{/each}
		</g>
		<circle cx="160" cy="94" r="6" fill="#ffdf91" stroke="#603f20" stroke-width="2" />
	</svg>
	<div class="outcome" aria-live="polite">{result}</div>
	{#each [left, right] as value, side (side)}
		{@const i = active + side * half}
		{@const { mass, arm } = factors(value)}
		{@const name = side ? 'B' : 'A'}
		<div class="side" class:second={side === 1}>
			<div class="formula">
				<strong>{name}</strong>{value
					? young
						? mass
						: mass + ' × ' + arm + ' = ' + moment(value)
					: '—'}
			</div>
			<span>{m.beamWeights}</span>
			<div class="picks">
				{#each [0, 1, 2, 3, 4, 5, 6] as n (n)}
					<button
						type="button"
						aria-label={name + ' · ' + m.beamWeights + ' · ' + n}
						aria-pressed={value !== null && mass === n}
						onclick={() => update(i, n, arm)}
					>
						{n}
					</button>
				{/each}
			</div>
			{#if !young}
				<span>{m.beamArm}</span>
				<div class="picks">
					{#each Array(limit).keys() as k (k)}
						<button
							type="button"
							aria-label={name + ' · ' + m.beamArm + ' · ' + (k + 1)}
							aria-pressed={value !== null && arm === k + 1}
							onclick={() => update(i, mass, k + 1)}
						>
							{k + 1}
						</button>
					{/each}
				</div>
			{/if}
		</div>
	{/each}
	<div class="actions">
		{#if active > 0}<button
				type="button"
				disabled={!designs[active - 1] && !designs[active - 1 + half]}
				onclick={copy}
			>
				{m.beamCopy}
			</button>{/if}
		<button
			type="button"
			disabled={!left && !right}
			onclick={() => {
				designs[active] = null;
				designs[active + half] = null;
			}}
		>
			{m.beamClear}
		</button>
	</div>
</fieldset>

<style>
	.beam {
		border: 0;
		min-width: 0;
		padding: 0;
		margin: 0 auto;
		width: 100%;
		max-width: 530px;
		--accent: #205e4e;
		color: #253f37;
	}
	.lever {
		transform-origin: 160px 94px;
	}
	@media (prefers-reduced-motion: no-preference) {
		.lever {
			transition: transform 0.32s ease-out;
		}
	}
	svg {
		display: block;
		width: 100%;
		margin-top: 10px;
	}
	.trials,
	.picks,
	.actions,
	.formula {
		display: flex;
		align-items: stretch;
		gap: 4px;
	}
	button {
		background: #fffef9;
		color: var(--accent);
		border: 1px solid #becbbc;
		flex: 1;
		min-width: 0;
		min-height: 40px;
		padding: 4px 1px;
		border-radius: 8px;
		font: inherit;
		font-weight: 650;
		cursor: pointer;
		overflow-wrap: anywhere;
	}
	button[aria-pressed='true'] {
		background: var(--accent);
		border-color: var(--accent);
		color: white;
	}
	button:disabled {
		opacity: 0.55;
	}
	.trials,
	.actions {
		font-size: 0.82rem;
	}
	small {
		display: block;
		font-size: 0.8rem;
		margin-top: 3px;
	}
	.second {
		--accent: #a7461b;
	}
	.outcome {
		text-align: center;
		font-weight: 700;
		padding: 10px 0;
	}
	.side {
		margin-bottom: 12px;
		padding: 8px;
		border: 1px solid #d5decc;
		background: #fffef8;
		border-radius: 12px;
	}
	.formula {
		justify-content: space-between;
		font-weight: 750;
		color: var(--accent);
		font-variant-numeric: tabular-nums;
	}
	span {
		display: block;
		font-size: 0.8rem;
		margin: 5px 0;
		line-height: 1.4;
	}
	.actions {
		gap: 8px;
	}
</style>
