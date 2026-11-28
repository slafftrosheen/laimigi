<script lang="ts">
	import { pipeFlow, pipeOpenings, pipeRoute, type PuzzleProps } from '#lib/learning/field-puzzles';
	import Icon from '#lib/components/Icon.svelte';
	import NetworkPipes from './NetworkPipes.svelte';
	let { locale, labels, level, round, solved, finish }: PuzzleProps = $props();
	// Offsets describe quarter turns from the connected layout.
	function initialTurns() {
		const starts = [
			[0, 1, 3, 0],
			[1, 3, 1, 0],
			[1, 1, 3, 1]
		];
		return starts[level].map((turn, i) => (turn + (round % 2 && i === 1 ? 1 : 0)) % 4);
	}
	let adjustments = $state([0, 0, 0, 0]);
	let turns = $derived(initialTurns().map((turn, i) => (turn + adjustments[i]) % 4));
	let flow = $derived(pipeFlow(turns));
	function rotate(i: number) {
		if (solved) return;
		adjustments[i] = (adjustments[i] + 1) % 4;
		if (pipeFlow(turns).reached) finish();
	}
</script>

{#if level > 0}
	<NetworkPipes {locale} {labels} {level} {round} {solved} {finish} />
{:else}
	<div class="waterworks">
		<div class="inlet" aria-label={labels.inlet} role="img">
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M12 2C11 6 4 11 4 16a8 8 0 0 0 16 0c0-5-7-10-8-14Z" fill="#7de0ee" />
			</svg>
		</div>
		<div class="tiles">
			{#each [0, 1, 2, 3, 4, 5] as cell (cell)}
				{@const i = pipeRoute.findIndex((item) => item === cell)}
				{#if i >= 0}
					{@const pipe =
						i === 1
							? 'M0 50H28Q50 50 50 72V100'
							: i === 2
								? 'M50 0V28Q50 50 72 50H100'
								: 'M0 50H100'}
					<button
						type="button"
						class="tile"
						disabled={solved}
						class:wet={i < flow.filled}
						aria-label={labels.pipe +
							' ' +
							(i + 1) +
							'. ' +
							labels.open +
							': ' +
							pipeOpenings(i, turns[i])
								.map((d) => labels.directions[d])
								.join(', ')}
						onclick={() => rotate(i)}
					>
						<svg viewBox="0 0 100 100" aria-hidden="true">
							<g style:transform={'rotate(' + turns[i] * 90 + 'deg)'}>
								<path d={pipe} class="outer" /><path d={pipe} class="inner" />
							</g>
							<circle cx="13" cy="14" r="2" fill="#718a83" /><circle
								cx="86"
								cy="85"
								r="2"
								fill="#718a83"
							/>
						</svg>
					</button>
				{:else}
					<span class="grass" aria-hidden="true"><Icon name="leaf" size={18} /></span>
				{/if}
			{/each}
		</div>
		<div class="outlet" class:watered={solved} aria-label={labels.outlet} role="img">
			<svg viewBox="0 0 30 42" aria-hidden="true">
				<path
					d="M15 39V17m0 14Q4 30 3 21q11-1 12 10m1-5q0-11 12-12 0 10-12 12"
					fill="#a8cf8b"
					stroke="#94bf81"
					stroke-width="2"
				/><g fill="#e9bc72">
					<circle cx="14" cy="7" r="5" /><circle cx="8" cy="13" r="5" /><circle
						cx="20"
						cy="13"
						r="5"
					/><circle cx="14" cy="17" r="5" />
				</g><circle cx="14" cy="12" r="4" fill="#865f33" />
			</svg>
		</div>
	</div>
{/if}

<style>
	.waterworks {
		display: grid;
		grid-template-columns: 30px minmax(0, 245px) 30px;
		justify-content: center;
		align-items: center;
		padding: 18px 3px;
		background: radial-gradient(ellipse at top, #3e594a, #203c39);
		border-radius: 15px;
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 3px;
	}
	.tile,
	.grass {
		aspect-ratio: 1;
		min-width: 0;
		display: grid;
		place-items: center;
	}
	.tile {
		padding: 0;
		border: 1px solid #81968b;
		border-radius: 7px;
		overflow: hidden;
		background: #36534e;
	}
	.tile svg {
		width: 100%;
		height: 100%;
		display: block;
	}
	.tile g {
		transform-origin: center;
	}
	.tile path {
		fill: none;
		stroke-linejoin: round;
	}
	.outer {
		stroke: #baab82;
		stroke-width: 26;
	}
	.inner {
		stroke: #535e53;
		stroke-width: 14;
	}
	.wet .inner {
		stroke: #6bd9e6;
	}
	.grass {
		color: #769c74;
	}
	.inlet,
	.outlet {
		position: relative;
		display: grid;
		justify-items: center;
	}
	.inlet {
		align-self: start;
		top: 25%;
		transform: translateY(-50%);
	}
	.outlet {
		align-self: end;
		bottom: 25%;
		transform: translateY(50%);
	}
	.inlet svg,
	.outlet svg {
		width: 22px;
	}
	.watered {
		filter: drop-shadow(0 0 8px #ffe18c);
	}
	@media (prefers-reduced-motion: no-preference) {
		.tile g {
			transition: transform 0.17s ease;
		}
	}
</style>
