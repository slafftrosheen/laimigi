<script lang="ts">
	import { tick } from 'svelte';
	import { fieldLabels } from '#lib/i18n/field-activities';
	import { fieldBrief } from '#lib/i18n/field-brief';
	import type { Locale, LocationKey } from '#lib/i18n/index';
	import Icon from '#lib/components/Icon.svelte';
	import PatternPress from './PatternPress.svelte';
	import StarChart from './StarChart.svelte';
	import Waterway from './Waterway.svelte';
	import BookBeetle from './BookBeetle.svelte';
	import Sunflower from './Sunflower.svelte';
	import BranchBalance from './BranchBalance.svelte';

	let {
		location,
		locale,
		level,
		initialRound = 0,
		oncomplete,
		onrestart
	}: {
		location: LocationKey;
		locale: Locale;
		level: number;
		initialRound?: number;
		oncomplete: (round: number) => void;
		onrestart?: () => void;
	} = $props();
	const puzzles = {
		school: PatternPress,
		observatory: StarChart,
		workshop: Waterway,
		library: BookBeetle,
		garden: Sunflower,
		tree: BranchBalance
	};
	let Puzzle = $derived(puzzles[location]);
	let labels = $derived(fieldLabels[locale]);
	let brief = $derived(fieldBrief(locale, location, level));
	let solved = $state(false);
	let replays = $state(0);
	let round = $derived(initialRound + replays);
	let heading = $state<HTMLHeadingElement>();
	let result = $state<HTMLDivElement>();

	async function finish() {
		if (solved) return;
		solved = true;
		oncomplete(round);
		await tick();
		result?.focus({ preventScroll: true });
	}
	async function replay() {
		replays++;
		solved = false;
		onrestart?.();
		await tick();
		heading?.focus({ preventScroll: true });
	}
</script>

<section class="field-game" data-round={round} aria-label={brief.title} lang={locale}>
	<h3 tabindex="-1" bind:this={heading}>{brief.title}</h3>
	<p class="instruction">{brief.instruction}</p>
	{#key round}<Puzzle {locale} {level} {round} {labels} {solved} {finish} />{/key}
	{#if solved}
		<div class="discovery" tabindex="-1" bind:this={result}>
			<div class="seal"><Icon name="check" size={22} /></div>
			<div>
				<strong>{labels.solved}</strong>
				<p>{brief.discovery}</p>
			</div>
			<button class="field-action" type="button" onclick={replay}>{labels.again}</button>
		</div>
	{/if}
</section>

<style>
	.field-game {
		width: 100%;
		min-width: 0;
		color: inherit;
	}
	h3 {
		color: inherit;
		font-size: clamp(1.38rem, 2.7vw, 2.15rem);
		line-height: 1.12;
		margin: 0;
		overflow-wrap: anywhere;
	}
	.instruction {
		margin: 0.6rem 0 1rem;
		color: inherit;
		opacity: 0.9;
		font-size: 0.94rem;
		line-height: 1.5;
	}
	.field-game :global(button) {
		font-family: inherit;
		cursor: pointer;
		touch-action: manipulation;
	}
	.field-game :global(button:disabled) {
		cursor: default;
	}
	.field-game :global(button:focus-visible),
	.discovery:focus-visible,
	h3:focus-visible {
		outline: 3px solid #4ec4de;
		outline-offset: 2px;
	}
	.field-game :global(.field-feedback) {
		color: inherit;
		font-size: 0.88rem;
		line-height: 1.4;
		margin: 0.5rem 0 0;
	}
	.field-game :global(.field-feedback:empty) {
		margin: 0;
	}
	.field-game :global(.field-key),
	.field-game :global(.field-action) {
		background: #f5dc99;
		color: #282c29;
		border: 1px solid #d8bd7e;
		border-bottom-width: 3px;
		font-weight: 700;
		border-radius: 9px;
		padding: 5px 12px;
		min-height: 44px;
		min-width: 44px;
	}
	.field-game :global(.field-action.quiet) {
		color: #f6f3e8;
		background: #34465a;
		border-color: #627385;
	}
	.field-game :global(.field-key:disabled),
	.field-game :global(.field-action:disabled) {
		opacity: 0.58;
	}
	.discovery {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: 10px;
		padding: 14px;
		margin-top: 12px;
		border: 1px solid #95b29c;
		background: #d8ebcf;
		color: #203e35;
		border-radius: 14px;
	}
	.seal {
		width: 39px;
		height: 39px;
		color: #f6e8aa;
		background: #386849;
		border-radius: 50%;
		display: grid;
		place-items: center;
	}
	.discovery strong {
		font-size: 1rem;
	}
	.discovery p {
		font-size: 0.88rem;
		line-height: 1.45;
		margin: 4px 0 0;
		color: #304e43;
	}
	.discovery button {
		grid-column: 2;
		justify-self: start;
	}
	.field-game :global(.sr-only) {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	@media (prefers-reduced-motion: no-preference) {
		.field-game :global(button:not(:disabled)) {
			transition: filter 0.14s ease;
		}
		.field-game :global(button:hover:not(:disabled)) {
			filter: brightness(1.09);
		}
		.field-game :global(button:active:not(:disabled)) {
			filter: brightness(0.9);
		}
		.discovery {
			animation: reveal 0.25s ease-out;
		}
		@keyframes reveal {
			from {
				opacity: 0;
				transform: translateY(5px);
			}
		}
	}
</style>
