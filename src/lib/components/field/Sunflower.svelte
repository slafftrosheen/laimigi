<script lang="ts">
	import type { PuzzleProps } from '#lib/learning/field-puzzles';
	import GrowthPlate from './GrowthPlate.svelte';
	import GrowthTrial from './GrowthTrial.svelte';
	let { labels, locale, level, round, solved, finish }: PuzzleProps = $props();
	let stages = $derived(
		[
			[0, 1, 4],
			[0, 1, 2, 4],
			[0, 1, 2, 3, 4]
		][level]
	);
	let tiles = $derived.by(() => {
		const order = round % 2 ? [4, 1, 3, 0, 2] : [2, 4, 0, 3, 1];
		return order.filter((stage) => stages.includes(stage));
	});
	let count = $state(0);
	let mistake = $state(false);
	function plant(stage: number) {
		if (solved) return;
		mistake = stages[count] !== stage;
		if (mistake) return;
		count++;
		if (count === stages.length) finish();
	}
</script>

{#if level > 0}
	<GrowthTrial {locale} {level} {round} {solved} {finish} />
{:else}
	<div class="potting-bench">
		<div class="row">
			{#each stages as stage, i (stage)}
				<div class="plot" class:planted={i < count}>
					{#if i < count}<GrowthPlate {stage} /><span class="sr-only">{labels.stages[stage]}</span>
					{:else}<span>{i + 1}</span>{/if}
				</div>
			{/each}
		</div>
		<div class="seed-rack">
			{#each tiles as stage (stage)}<button
					type="button"
					disabled={solved || stages.indexOf(stage) < count}
					onclick={() => plant(stage)}
				>
					<GrowthPlate {stage} /><span>{labels.stages[stage]}</span>
				</button>{/each}
		</div>
	</div>
	<p class="field-feedback" role="status">{mistake ? labels.retry : ''}</p>
{/if}

<style>
	.potting-bench {
		border-radius: 15px;
		padding: 16px 8px 12px;
		background: #d4dfbd;
	}
	.row,
	.seed-rack {
		display: flex;
		align-items: stretch;
		justify-content: center;
		gap: clamp(3px, 1vw, 8px);
	}
	.plot {
		display: grid;
		place-items: center;
		min-width: 0;
		width: 17%;
		max-width: 60px;
		aspect-ratio: 1;
		color: #5c6845;
		font:
			bold 1.1rem/1 Georgia,
			serif;
		border: 1px dashed #7d8d69;
		border-radius: 100% 100% 8px 8px;
	}
	.plot.planted {
		background: #f8f1d6;
		border-style: solid;
	}
	.plot :global(svg) {
		max-width: 90%;
		height: 100%;
	}
	.seed-rack {
		margin-top: 15px;
		flex-wrap: wrap;
	}
	.seed-rack button {
		width: clamp(63px, 17%, 85px);
		min-height: 62px;
		border: 1px solid #9ca782;
		border-bottom-width: 3px;
		border-radius: 9px;
		padding: 4px 3px 7px;
		background: #fff8df;
		color: #314838;
	}
	.seed-rack button :global(svg) {
		height: 49px;
		width: 100%;
		display: block;
	}
	.seed-rack span {
		font-size: 0.74rem;
	}
	.seed-rack button:disabled {
		opacity: 0.44;
	}
</style>
