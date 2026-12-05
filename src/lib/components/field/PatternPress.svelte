<script lang="ts">
	import type { PuzzleProps } from '#lib/learning/field-puzzles';
	import NumberPress from './NumberPress.svelte';
	let { labels, locale, level, round, solved, finish }: PuzzleProps = $props();
	let count = $state(0);
	let mistake = $state(false);
	const motifs = [
		[0, 1],
		[0, 0, 1],
		[0, 1, 2],
		[0, 1, 1]
	] as const;
	let motif = $derived(motifs[round % motifs.length].map((shape) => (shape + round) % 3));
	let needed = $derived(motif.length);
	const glyphs = ['●', '▲', '◆'];
	function stamp(shape: number) {
		if (solved) return;
		mistake = shape !== motif[count % motif.length];
		if (mistake) return;
		count++;
		if (count === needed) finish();
	}
</script>

{#if level > 0}
	<NumberPress {locale} {level} {round} {solved} {finish} />
{:else}
	<div class="press">
		<div class="strip">
			{#each [...motif, ...motif] as shape, i (i)}
				<span data-shape={shape} aria-label={labels.shapes[shape]} role="img">{glyphs[shape]}</span>
			{/each}
			{#each Array(needed).keys() as i (i)}
				{@const shape = motif[i % motif.length]}
				<span
					class="slot"
					class:next={i === count}
					data-shape={i < count ? shape : null}
					aria-label={i < count ? labels.shapes[shape] : '?'}
					role="img"
				>
					{i < count ? glyphs[shape] : '·'}
				</span>
			{/each}
		</div>
		<div class="stamp-tray">
			{#each glyphs as glyph, shape (shape)}
				<button
					type="button"
					data-stamp={shape}
					disabled={solved}
					onclick={() => stamp(shape)}
					aria-label={labels.stamp + ' · ' + labels.shapes[shape]}
				>
					<span aria-hidden="true">{glyph}</span><small>{labels.shapes[shape]}</small>
				</button>
			{/each}
		</div>
	</div>
	<p class="field-feedback" role="status">{mistake ? labels.retry : ''}</p>
{/if}

<style>
	.press {
		background: repeating-linear-gradient(90deg, transparent 0 9px, #041e3110 9px 10px), #edd6a5;
		border-radius: 15px;
		overflow: hidden;
		padding: clamp(14px, 3vw, 26px) 10px 16px;
	}
	.strip {
		display: flex;
		align-items: center;
		justify-content: center;
		color: #7c6648;
		border-block: 3px double #aa8657;
		padding: 10px 0;
		background: #fff3d2;
		gap: clamp(1px, 0.9vw, 8px);
	}
	.strip span {
		font-size: clamp(16px, 3.4vw, 30px);
		line-height: 1.35;
		width: min(8%, 38px);
		text-align: center;
	}
	.strip .slot {
		border-bottom: 2px dotted #9b795a;
	}
	.strip .next {
		background: #efdab1;
		border-radius: 3px;
	}
	[data-shape='0'],
	button[data-stamp='0'] > span {
		color: #1c696a;
	}
	[data-shape='1'],
	button[data-stamp='1'] > span {
		color: #b54931;
	}
	[data-shape='2'],
	button[data-stamp='2'] > span {
		color: #644d91;
	}
	.stamp-tray {
		display: flex;
		justify-content: center;
		gap: 8px;
		margin-top: 22px;
	}
	.stamp-tray button {
		background: #fff8e7;
		color: #353329;
		border: 1px solid #ae8b5e;
		border-bottom-width: 4px;
		border-radius: 12px;
		min-width: 0;
		width: 29%;
		max-width: 94px;
		min-height: 62px;
		padding: 3px;
	}
	.stamp-tray button span,
	.stamp-tray small {
		display: block;
	}
	.stamp-tray button span {
		font-size: 1.55rem;
		line-height: 1.15;
	}
	small {
		font-size: 0.76rem;
	}
</style>
