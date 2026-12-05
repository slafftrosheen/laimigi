<script lang="ts">
	import { asset } from '$app/paths';
	import { signalText } from '#lib/i18n/signal-workshop';
	import type { Locale } from '#lib/types';
	import Icon from './Icon.svelte';

	let {
		locale,
		contentLocale,
		state,
		mounted,
		onopen,
		onferry
	}: {
		locale: Locale;
		contentLocale: Locale;
		state: 'locked' | 'ready' | 'lit';
		mounted: boolean;
		onopen: () => void;
		onferry: () => void;
	} = $props();

	const id = $props.id();
	let t = $derived(signalText[locale]);
	let narration = $derived(signalText[contentLocale]);
</script>

<section class="landing" data-signal-landing={state} aria-labelledby={id}>
	<div class="copy">
		<h2 {id} lang={contentLocale}>{narration.title}</h2>
		<p lang={contentLocale}>{state === 'lit' ? narration.done : narration[state]}</p>
		<button type="button" disabled={!mounted} onclick={state === 'locked' ? onferry : onopen}>
			<Icon name={state === 'locked' ? 'ferry' : 'signal'} size={19} />
			{state === 'locked' ? t.sail : state === 'lit' ? t.replay : t.enter}
			<Icon name="arrow" size={16} />
		</button>
	</div>
	<img
		src={asset(state === 'lit' ? 'world/signal-maker.webp' : 'world/signal-workshop.webp')}
		width={state === 'lit' ? 240 : 330}
		height={state === 'lit' ? 240 : 360}
		loading="lazy"
		decoding="async"
		alt=""
	/>
</section>

<style>
	.landing {
		display: grid;
		grid-template-columns: minmax(0, 1fr) clamp(83px, 26vw, 212px);
		align-items: center;
		gap: clamp(8px, 3vw, 24px);
		padding: clamp(13px, 4vw, 34px);
		border: 1px solid #e8dbc1;
		border-radius: 24px;
		background: var(--play-cream);
		color: var(--play-ink);
		font-family: var(--font-play-body);
	}
	.landing h2 {
		font: 800 clamp(1.4rem, 4vw, 2.8rem)/1.12 var(--font-play-display);
		letter-spacing: -0.02em;
	}
	.landing p {
		margin: 8px 0 13px;
		max-width: 54ch;
		line-height: 1.5;
	}
	.landing img {
		width: 100%;
		max-height: 166px;
		height: auto;
		object-fit: contain;
		border-radius: 20%;
	}
	.landing button {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		padding: 7px 12px;
		border: 1px solid var(--play-ink);
		border-radius: 999px;
		background: var(--play-ink);
		color: white;
		font-size: 0.85rem;
		text-align: start;
	}
	.landing button:hover {
		background: #34445f;
	}
	.landing button:focus-visible {
		outline: 3px solid var(--play-ink);
		outline-offset: 3px;
	}
	@media (max-width: 425px) {
		.landing {
			position: relative;
			grid-template-columns: 1fr;
		}
		.landing h2 {
			min-height: 54px;
			margin-inline-end: 68px;
			display: flex;
			align-items: center;
		}
		.landing img {
			position: absolute;
			width: 58px;
			height: 58px;
			inset: 9px 10px auto auto;
		}
	}
</style>
