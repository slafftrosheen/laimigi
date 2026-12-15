<script lang="ts">
	import { onMount } from 'svelte';
	import { getMessages, type Locale } from '#lib/i18n/index';
	import type { TrialOptions } from '#lib/types';
	import { spin, spinSummary, wheels } from '#lib/learning/spinner';
	let {
		locale,
		options,
		designs = $bindable()
	}: { locale: Locale; options: TrialOptions; designs: (string | null)[] } = $props();
	let m = $derived(getMessages(locale));
	let half = $derived(designs.length / 2);
	let settings = $derived(wheels(options));
	let active = $state(0);
	let turns = $state<Record<number, number>>({});
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});
	let format = $derived(
		new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 })
	);
	function draw(i: number, all = false) {
		designs[i] = spin(designs[i], settings.size, all);
		turns[i] = (turns[i] ?? 0) + 1;
	}
</script>

<fieldset disabled={!ready} class="spinners">
	<legend class="sr-only">{m.spinTool}</legend>
	{#each designs as design, i (i)}<input type="hidden" name="reading" value={design ?? ''} />{/each}
	<p>{half === 1 ? m.spinYoung : m.spinGuide}</p>
	{#if half > 1}
		<div class="tabs">
			{#each Array(half).keys() as i (i)}
				<button type="button" aria-pressed={i === active} onclick={() => (active = i)}>
					{m.trial}
					{i + 1}
					<small>
						{[designs[i], designs[i + half]].filter((d) => d?.length === settings.size + 1).length} /
						2
					</small>
				</button>
			{/each}
		</div>
	{/if}
	{#key active}
		<div class="wheels">
			{#each settings.suns as suns, side (side)}
				{@const i = active + side * half}
				{@const name = side === 0 ? 'A' : 'B'}
				{@const result = spinSummary(designs[i], suns)}
				{@const last = result.sectors.at(-1)}
				{@const full = result.count === settings.size}
				<section aria-label={name} class:second={side === 1}>
					<header><strong>{name}</strong><span>{suns} / 8</span></header>
					<svg
						viewBox="0 0 160 160"
						role="img"
						aria-label={name + ' · ' + m.spinGold + ' ' + suns + ' / 8'}
					>
						<circle cx="80" cy="80" r="79" fill="#284c44" />
						{#each Array(8).keys() as n (n)}
							<g transform={'rotate(' + n * 45 + ' 80 80)'}>
								<path
									d="M80 80L51.3 10.71 A75 75 0 0 1 108.7 10.71Z"
									fill={n < suns ? '#ffcd56' : '#95d4e5'}
									stroke="#fff9e6"
									stroke-width="2"
								/>
								<g transform={'rotate(' + -n * 45 + ' 80 25)'}>
									{#if n < suns}
										<circle cx="80" cy="25" r="6.3" fill="#a94f14" />
										{#each Array(8).keys() as ray (ray)}
											<path
												d="M80 16v-3"
												stroke="#a94f14"
												stroke-width="2.6"
												stroke-linecap="round"
												transform={'rotate(' + ray * 45 + ' 80 25)'}
											/>
										{/each}
									{:else}
										<path
											d="M80 13 C78 18 72 24 72 28 A8 8 0 0 0 88 28 C88 24 82 18 80 13"
											fill="#20567a"
										/>
										<path
											d="M76 28 q0 3 3 4"
											stroke="#dbf2ff"
											stroke-width="2"
											fill="none"
											stroke-linecap="round"
										/>
									{/if}
								</g>
							</g>
						{/each}
						{#if last !== undefined}
							<g
								class="pointer"
								style:transform={'rotate(' + ((turns[i] ?? 0) * 360 + last * 45) + 'deg)'}
							>
								<path d="M80 35L89 81H71Z" fill="#153d35" stroke="white" stroke-width="2" />
							</g>
						{/if}
						<circle cx="80" cy="80" r="9" fill="#234941" stroke="#fffdf3" stroke-width="3" />
					</svg>
					<div class="score" aria-live="polite">
						<strong>{m.spinHits} · {result.hits}</strong>
						<small>{m.spinCount} · {result.count}/{settings.size}</small>
						{#if last !== undefined}<small>
								{m.spinLast} · {last < suns ? m.spinSun : m.spinRain}
							</small>{/if}
					</div>
					<div class="history" aria-label={m.spinHistory} role="list">
						{#each result.sectors as sector, j (j)}
							<span
								role="listitem"
								aria-label={j + 1 + ' · ' + (sector < suns ? m.spinSun : m.spinRain)}
								class:sun={sector < suns}
							></span>
						{/each}
					</div>
					<button
						class="primary"
						type="button"
						aria-label={m.spinOnce + ' ' + name}
						disabled={full}
						onclick={() => draw(i)}
					>
						{m.spinOnce}
						{name}
					</button>
					{#if half > 1}<button
							type="button"
							disabled={full}
							aria-label={m.spinRest + ' ' + name}
							onclick={() => draw(i, true)}
						>
							{m.spinRest}
						</button>{/if}
					<button
						type="button"
						class="reset"
						disabled={!designs[i]}
						aria-label={m.spinClear + ' ' + name}
						onclick={() => {
							designs[i] = null;
							turns[i] = 0;
						}}
					>
						{m.spinClear}
					</button>
				</section>
			{/each}
		</div>
	{/key}
	{#if half > 1}
		<div class="rates">
			{#each settings.suns as suns, side (side)}
				{@const samples = designs
					.slice(side * half, side * half + half)
					.map((d) => spinSummary(d, suns))}
				{@const total = samples.reduce((sum, r) => sum + r.count, 0)}
				{@const hits = samples.reduce((sum, r) => sum + r.hits, 0)}
				<div>
					<b>{side === 0 ? 'A' : 'B'}</b><span>
						{m.spinChance} <strong>{format.format(suns / 8)}</strong>
					</span><span>
						{m.spinObserved} <strong>{total ? format.format(hits / total) : '—'}</strong>
						({hits}/{total})
					</span>
				</div>
			{/each}
		</div>
	{/if}
	<p>{m.spinChart}</p>
</fieldset>

<style>
	.spinners {
		border: 0;
		min-width: 0;
		padding: 0;
		margin: 0 auto;
		width: 100%;
		max-width: 560px;
		color: #244940;
		--accent: #225c4b;
	}
	.wheels {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 8px;
	}
	.tabs,
	header,
	.rates div {
		display: flex;
		align-items: center;
		gap: 6px;
		justify-content: space-between;
	}
	.tabs {
		margin-bottom: 10px;
	}
	.tabs button {
		flex: 1;
	}
	p,
	.rates {
		font-size: 0.84rem;
		line-height: 1.55;
		margin: 10px 0;
	}
	.rates div {
		align-items: baseline;
		flex-wrap: wrap;
		border-top: 1px solid #d2dfd1;
		padding: 6px 0;
	}
	section {
		min-width: 0;
		display: grid;
		align-content: start;
		background: #f2f6e8;
		border: 1px solid #d6e0cb;
		padding: 8px;
		border-radius: 16px;
		gap: 6px;
		text-align: center;
		overflow-wrap: anywhere;
	}
	section.second {
		--accent: #9f471c;
		background: #fff3dd;
		border-color: #ecd8ae;
	}
	header {
		font-size: 0.88rem;
		font-weight: 650;
		color: var(--accent);
	}
	header strong {
		font-size: 1.2rem;
	}
	svg {
		width: 100%;
		max-width: 188px;
		margin: auto;
	}
	.pointer {
		transform-origin: 80px 80px;
	}
	@media (prefers-reduced-motion: no-preference) {
		.pointer {
			transition: transform 0.48s ease-out;
		}
	}
	.score {
		font-size: 0.9rem;
		min-height: 4.3em;
		line-height: 1.45;
	}
	small {
		display: block;
		font-weight: 500;
		font-size: 0.78rem;
	}
	button {
		background: #fffef9;
		color: var(--accent);
		border: 1px solid #becbbc;
		min-height: 40px;
		padding: 5px 3px;
		border-radius: 9px;
		font: inherit;
		font-size: 0.85rem;
		font-weight: 650;
		cursor: pointer;
		overflow-wrap: anywhere;
		min-width: 0;
	}
	.primary,
	button[aria-pressed='true'] {
		color: white;
		background: var(--accent);
		border-color: var(--accent);
	}
	.reset {
		border: none;
		background: none;
		min-height: 32px;
	}
	button:disabled {
		opacity: 0.55;
		cursor: default;
	}
	.history {
		display: grid;
		grid-template-columns: repeat(8, 1fr);
		gap: 3px;
		min-height: 30px;
		align-content: start;
	}
	.history span {
		aspect-ratio: 1;
		max-width: 14px;
		background: #35789a;
		border-radius: 2px;
	}
	.history span.sun {
		border-radius: 50%;
		background: #ffcb47;
		border: 1px solid #ac5811;
	}
</style>
