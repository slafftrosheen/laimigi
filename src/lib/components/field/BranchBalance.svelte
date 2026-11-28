<script lang="ts">
	import type { PuzzleProps } from '#lib/learning/field-puzzles';
	import BalanceTrial from './BalanceTrial.svelte';
	let { labels, locale, level, round, solved, finish }: PuzzleProps = $props();
	let target = $derived([3, 5, 8][level] + (round % 2));
	let weights = $state<number[]>([]);
	let total = $derived(weights.reduce((sum, mass) => sum + mass, 0));
	let tilt = $derived(Math.max(-13, Math.min(13, (total - target) * 3)));
	let message = $state<'heavier' | 'lighter' | ''>('');
	function add(mass: number) {
		if (solved || weights.length >= target) return;
		weights = [...weights, mass];
		message = '';
	}
	function remove(i: number) {
		if (solved) return;
		weights = weights.filter((_, index) => index !== i);
		message = '';
	}
	function weigh() {
		if (solved) return;
		if (total === target) {
			message = '';
			finish();
		} else message = total > target ? 'heavier' : 'lighter';
	}
</script>

{#if level > 0}
	<BalanceTrial {locale} {level} {round} {solved} {finish} />
{:else}
	<div class="balance">
		<div
			class="illustration"
			role="img"
			aria-label={labels.compare +
				' · ' +
				labels.target +
				' ' +
				target +
				', ' +
				labels.yourPan +
				' ' +
				total}
		>
			<svg viewBox="0 0 300 125" aria-hidden="true">
				<path d="M139 112q8-24 8-55h7q-1 34 8 55l12 5h-46Z" fill="#866843" />
				<path d="M139 65q-15 0-18-12 16-2 18 12m21-9q3-15 17-16-1 14-17 16" fill="#97b176" />
				<g class="beam" style:transform={'rotate(' + tilt + 'deg)'}>
					<path
						d="M47 52q61-5 103-2t103-1"
						fill="none"
						stroke="#b9985f"
						stroke-width="7"
						stroke-linecap="round"
					/>
					{#each [52, 248] as x, i (x)}
						<g
							class="pan"
							style:transform-origin={x + 'px 50px'}
							style:transform={'rotate(' + -tilt + 'deg)'}
						>
							<path
								d={'M' + (x - 26) + ' 91l26-41 26 41'}
								fill="none"
								stroke="#b9c39d"
								stroke-width="1.6"
							/>
							<path d={'M' + (x - 28) + ' 91h56q-8 15-28 15t-28-15Z'} fill="#d3a75f" />
							<rect
								x={x - 13}
								y="69"
								width="26"
								height="21"
								rx="5"
								fill={i ? '#b7d9ba' : '#edc879'}
							/>
							<text
								{x}
								y="85"
								text-anchor="middle"
								fill="#273f35"
								font-size="14"
								font-family="system-ui"
								font-weight="700"
							>
								{i ? total : target}
							</text>
						</g>
					{/each}
					<circle cx="150" cy="50" r="5" fill="#e4bc71" />
				</g>
			</svg>
		</div>
		<div class="weights">
			{#each [1, 2, 3] as mass (mass)}
				<button
					type="button"
					class="field-key"
					aria-label={labels.weight + ' +' + mass}
					disabled={solved || weights.length >= target}
					onclick={() => add(mass)}
				>
					+{mass}
				</button>
			{/each}
		</div>
		<div class="contents" aria-label={labels.yourPan} role="group">
			{#each weights as mass, i (i)}<button
					type="button"
					disabled={solved}
					aria-label={labels.remove + ' · ' + labels.weight + ' ' + mass}
					onclick={() => remove(i)}
				>
					{mass} ×
				</button>{/each}
		</div>
		<button class="field-action" type="button" disabled={solved || !weights.length} onclick={weigh}>
			{labels.test}
		</button>
	</div>
	<p class="field-feedback" role="status">{message ? labels[message] : ''}</p>
{/if}

<style>
	.balance {
		display: grid;
		justify-items: center;
		background: radial-gradient(ellipse at top, #4c674f, #2a443f);
		border-radius: 15px;
		padding: 0 10px 14px;
	}
	.illustration {
		width: min(100%, 320px);
	}
	.illustration svg {
		width: 100%;
		display: block;
		overflow: visible;
	}
	.beam {
		transform-origin: 150px 50px;
	}
	.weights,
	.contents {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		align-items: center;
		justify-content: center;
	}
	.contents {
		min-height: 20px;
		padding: 3px;
		margin-bottom: 3px;
	}
	.contents button {
		min-width: 44px;
		min-height: 44px;
		background: #f4e6c3;
		color: #344b3a;
		border: 1px solid #9ba888;
		border-radius: 8px;
		font-size: 0.81rem;
	}
	@media (prefers-reduced-motion: no-preference) {
		.beam,
		.pan {
			transition: transform 0.32s ease-in-out;
		}
	}
</style>
