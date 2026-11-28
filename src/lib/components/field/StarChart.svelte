<script lang="ts">
	import type { PuzzleProps } from '#lib/learning/field-puzzles';
	import { skyPatternLabels } from '#lib/i18n/sky-patterns';
	import StarSurvey from './StarSurvey.svelte';
	let { labels, locale, level, round, solved, finish }: PuzzleProps = $props();
	const points = [
		[12, 68],
		[30, 28],
		[47, 60],
		[72, 23]
	];
	let backwards = $derived(round % 2 === 1);
	let order = $derived(backwards ? [3, 2, 1, 0] : [0, 1, 2, 3]);
	let stars = $derived(points.map(([x, y]) => [backwards ? 100 - x : x, y]));
	let words = $derived(skyPatternLabels[locale]);
	let count = $state(0);
	let mistake = $state(false);
	function connect(index: number) {
		if (solved) return;
		mistake = index !== order[count];
		if (mistake) return;
		count++;
		if (count === stars.length) finish();
	}
</script>

{#if level > 0}
	<StarSurvey {locale} {level} {round} {solved} {finish} />
{:else}
	<p class="direction">{backwards ? words.backward : words.forward}</p>
	<div class="sky">
		<svg class="lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
			<polyline
				points={order
					.slice(0, count)
					.map((i) => stars[i].join(','))
					.join(' ')}
				fill="none"
				stroke="#f7d073"
				stroke-width="2.5"
				vector-effect="non-scaling-stroke"
				stroke-linejoin="round"
			/>
		</svg>
		{#each stars as [x, y], i (i)}
			<button
				type="button"
				class="star"
				class:lit={order.indexOf(i) < count}
				style:left={x + '%'}
				style:top={y + '%'}
				aria-label={labels.star + ' ' + (i + 1)}
				aria-pressed={order.indexOf(i) < count}
				disabled={solved}
				onclick={() => connect(i)}
			>
				<span aria-hidden="true">✦</span><b>{i + 1}</b>
			</button>
		{/each}
	</div>
	<p class="field-feedback" role="status">
		{solved
			? ''
			: (mistake ? labels.retry + ' ' : '') + labels.nextStar + ' · ' + (order[count] + 1)}
	</p>
{/if}

<style>
	.direction {
		margin: 0 0 5px;
		font-weight: 700;
	}
	.sky {
		position: relative;
		height: clamp(175px, 21vw, 215px);
		overflow: hidden;
		border-radius: 15px;
		background:
			radial-gradient(ellipse at 30% 120%, #3f5d82, transparent 65%),
			radial-gradient(ellipse at 95% 0, #49355c, transparent 65%), #18243c;
	}
	.sky::before {
		content: '';
		position: absolute;
		inset: 0;
		background-image:
			radial-gradient(1px 1px at 10px 8px, #b7c9e5 95%, transparent),
			radial-gradient(1px 1px at 57px 33px, #90b8c8 95%, transparent);
		background-size:
			73px 47px,
			111px 69px;
	}
	.lines {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.star {
		position: absolute;
		width: 44px;
		height: 48px;
		border: none;
		padding: 0;
		background: none;
		color: #f7ecd4;
		transform: translate(-50%, -50%);
		display: grid;
		place-items: center;
	}
	.star span {
		font-size: 2.1rem;
		line-height: 1;
		text-shadow: 0 0 12px #f7d07370;
	}
	.star b {
		position: absolute;
		bottom: -5px;
		left: 50%;
		transform: translateX(-50%);
		font:
			700 0.76rem/1.2 system-ui,
			sans-serif;
		padding: 1px 4px;
		border-radius: 5px;
		background: #192a40;
	}
	.star.lit {
		color: #ffda75;
	}
	.star.lit span {
		text-shadow: 0 0 12px #f7d073;
	}
	@media (prefers-reduced-motion: no-preference) {
		.star span {
			transition: transform 0.18s ease;
		}
		.star:hover span,
		.star:focus-visible span {
			transform: scale(1.18);
		}
	}
</style>
