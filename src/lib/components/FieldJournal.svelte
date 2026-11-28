<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import {
		formatMessage,
		getMessages,
		locationKeys,
		type Locale,
		type LocationKey
	} from '#lib/i18n/index';
	import { fieldMasteryCopy } from '#lib/i18n/field-mastery';
	import { fieldMark, type FieldMark } from '#lib/learning/field-mastery';
	import { AGE_BANDS, type AgeBand } from '#lib/types';

	let {
		locale,
		completed,
		ageBand,
		mastery,
		onselect
	}: {
		locale: Locale;
		completed: readonly LocationKey[];
		ageBand?: AgeBand;
		mastery?: readonly FieldMark[];
		onselect?: (location: LocationKey) => void;
	} = $props();

	const copy = {
		lv: {
			title: 'Pētnieka dienasgrāmata',
			hint: 'Katrā vietā izpildi uzdevumu un saņem zīmogu.',
			done: 'Visas sešas vietas izpētītas. Zīmogu kolekcija ir pilna!',
			total: 'Savāktie zīmogi',
			earned: 'Zīmogs iegūts',
			empty: 'Zīmogs vēl jāiegūst'
		},
		ru: {
			title: 'Дневник исследователя',
			hint: 'Выполни задание в каждом месте и собери все печати.',
			done: 'Все шесть мест исследованы. Коллекция печатей собрана!',
			total: 'Собрано печатей',
			earned: 'Печать получена',
			empty: 'Печать ещё предстоит получить'
		},
		en: {
			title: 'Field journal',
			hint: 'Finish an activity at each place to collect its stamp.',
			done: 'All six places explored. Your stamp collection is complete!',
			total: 'Stamps collected',
			earned: 'Stamp collected',
			empty: 'Stamp to discover'
		}
	};

	const seals: Record<LocationKey, { ink: string; tilt: string }> = {
		school: { ink: '#366557', tilt: '-5deg' },
		observatory: { ink: '#635681', tilt: '4deg' },
		workshop: { ink: '#995133', tilt: '-4deg' },
		library: { ink: '#2b6470', tilt: '5deg' },
		garden: { ink: '#4e713f', tilt: '-5deg' },
		tree: { ink: '#815833', tilt: '3deg' }
	};

	const headingId = $props.id();
	let m = $derived(getMessages(locale));
	let t = $derived(copy[locale]);
	let count = $derived(locationKeys.filter((place) => completed.includes(place)).length);
	let bandCopy = $derived(fieldMasteryCopy[locale]);
	let earnedMarks = $derived(new Set(mastery));
	let bandCount = $derived.by(() => {
		const band = ageBand;
		return band
			? locationKeys.filter((place) => earnedMarks.has(fieldMark(place, band))).length
			: 0;
	});
	let hasUnrecorded = $derived(
		completed.some((place) => AGE_BANDS.every((band) => !earnedMarks.has(fieldMark(place, band))))
	);
	function printBand(band: AgeBand) {
		return band.replace('-', '–');
	}
</script>

<section class="journal" aria-labelledby={headingId}>
	<header class="journal-head">
		<div class="journal-title">
			<h2 id={headingId}>{t.title}</h2>
			<p>{count === locationKeys.length ? t.done : t.hint}</p>
		</div>
		<span class="journal-count" role="status" aria-atomic="true">
			<span class="sr">{t.total}</span>
			<Icon name="compass" size={18} />
			{count}<span class="denominator">/ {locationKeys.length}</span>
		</span>
	</header>
	{#if ageBand && mastery}
		<div class="band-summary">
			<span data-band-progress={ageBand}>
				{formatMessage(bandCopy.progress, {
					band: printBand(ageBand),
					count: bandCount,
					total: locationKeys.length
				})}
			</span>
			{#if hasUnrecorded}<span class="legacy">{bandCopy.legacy}</span>{/if}
		</div>
	{/if}
	<ul class="stamps">
		{#each locationKeys as place (place)}
			{@const earned = completed.includes(place)}
			{@const bands = AGE_BANDS.filter((band) => earnedMarks.has(fieldMark(place, band)))}
			<li style:--ink={seals[place].ink} style:--tilt={seals[place].tilt} class:earned>
				{#snippet stamp()}
					<span class="seal" aria-hidden="true">
						<span class="impression">
							<Icon name={place} size={32} stroke={1.6} />
						</span>
						{#if earned}<span class="check"><Icon name="check" size={12} stroke={3} /></span>{/if}
					</span>
					<span class="place-name">{m[place]}</span>
					<span class="sr">{earned ? t.earned : t.empty}</span>
					{#if mastery}
						<span class="bands" aria-hidden="true">
							{#each AGE_BANDS as band (band)}
								<span
									class="band"
									data-band={band}
									data-earned={bands.includes(band)}
									data-current={band === ageBand}
								>
									{#if bands.includes(band)}<Icon
											name="check"
											size={9}
											stroke={3}
										/>{/if}{printBand(band)}
								</span>
							{/each}
						</span>
						<span class="sr">
							{bands.length
								? formatMessage(bandCopy.recorded, { bands: bands.map(printBand).join(', ') })
								: bandCopy.none}
						</span>
					{/if}
				{/snippet}
				{#if onselect}
					<button type="button" class="stamp" onclick={() => onselect?.(place)}>
						{@render stamp()}
					</button>
				{:else}
					<span class="stamp">{@render stamp()}</span>
				{/if}
			</li>
		{/each}
	</ul>
</section>

<style>
	.journal {
		--paper: #f7efdd;
		color: #263d3a;
		background-color: var(--paper);
		background-image: repeating-linear-gradient(
			0deg,
			transparent,
			transparent 27px,
			#82745312 27px,
			#82745312 28px
		);
		border: 1px solid #d5c6a7;
		border-radius: 18px 25px 22px 16px;
		box-shadow:
			inset 5px 0 #e7d6b9,
			0 3px #b4a68c,
			0 6px 0 -1px #decfb6;
		padding: clamp(1.15rem, 3vw, 2.2rem);
		position: relative;
	}
	.journal-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
	}
	.journal-title h2 {
		font-family: var(--font-display, Georgia, serif);
		font-weight: 600;
		font-size: clamp(1.5rem, 3vw, 2.05rem);
		line-height: 1.1;
		color: #243c38;
		letter-spacing: -0.04em;
		margin: 0;
	}
	.journal-title p {
		margin: 7px 0 0;
		color: #4f5f55;
		font-size: 0.87rem;
		line-height: 1.5;
	}
	.journal-count {
		display: inline-flex;
		flex: none;
		align-items: center;
		gap: 5px;
		color: #254c41;
		border: 1px solid #a3ac91;
		border-radius: 99px;
		padding: 5px 10px;
		font: 700 0.83rem/1.3 var(--font-body, sans-serif);
		font-variant-numeric: tabular-nums;
	}
	.denominator {
		font-weight: 500;
	}
	.band-summary {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 3px 15px;
		margin-top: 12px;
		color: #365947;
		font-size: 0.85rem;
		line-height: 1.45;
		font-weight: 700;
	}
	.legacy {
		color: #536254;
		font-size: 0.8rem;
		font-weight: 450;
	}
	.stamps {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 10px;
		padding: 0;
		margin: clamp(19px, 3vw, 28px) 0 0;
		list-style: none;
	}
	.stamp {
		display: flex;
		height: 100%;
		width: 100%;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		text-align: center;
		color: inherit;
		border: 0;
		background: transparent;
		border-radius: 8px;
		padding: 3px 2px;
		font: inherit;
	}
	button.stamp {
		cursor: pointer;
	}
	button.stamp:focus-visible {
		outline: 3px solid #316b5e;
		outline-offset: 3px;
	}
	.seal {
		position: relative;
		display: grid;
		place-items: center;
		width: clamp(46px, 6vw, 69px);
		aspect-ratio: 1;
		color: #808173;
		border: 1.5px dashed #a8a48e;
		border-radius: 50%;
		transition: transform 180ms ease-out;
	}
	.impression {
		width: 80%;
		height: 80%;
		display: grid;
		place-items: center;
	}
	.earned .seal {
		background: color-mix(in srgb, var(--ink) 9%, var(--paper));
		border: 2px solid var(--ink);
		color: var(--ink);
		transform: rotate(var(--tilt));
	}
	.earned .impression {
		border: 1px dashed currentColor;
		border-radius: 50%;
	}
	.check {
		position: absolute;
		bottom: -2px;
		right: -3px;
		display: grid;
		place-items: center;
		height: 20px;
		width: 20px;
		color: var(--paper);
		background: var(--ink);
		border: 2px solid var(--paper);
		border-radius: 50%;
	}
	.place-name {
		max-width: 14ch;
		font-size: 0.8rem;
		font-weight: 650;
		line-height: 1.3;
		overflow-wrap: anywhere;
	}
	.bands {
		display: inline-flex;
		justify-content: center;
		align-items: center;
		gap: 3px;
		margin-top: auto;
	}
	.band {
		display: inline-flex;
		align-items: center;
		gap: 1px;
		white-space: nowrap;
		padding: 2px 3px;
		border-radius: 4px;
		border: 1px solid #adae91;
		color: #4f594d;
		font: 600 0.66rem/1.2 var(--font-body, sans-serif);
		font-variant-numeric: tabular-nums;
	}
	.band[data-earned='true'] {
		background: var(--ink);
		border-color: var(--ink);
		color: #fffdf0;
	}
	.band[data-current='true'] {
		outline: 1.5px solid var(--ink);
		outline-offset: 1px;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		button.stamp:hover .seal {
			transform: translateY(-3px) rotate(var(--tilt));
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.earned .check {
			animation: stamp-press 260ms ease-out both;
		}
		@keyframes stamp-press {
			0% {
				opacity: 0;
				transform: scale(1.55) rotate(-14deg);
			}
			70% {
				opacity: 1;
				transform: scale(0.91);
			}
			100% {
				transform: scale(1);
			}
		}
	}
	@media (max-width: 850px) {
		.stamps {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 18px 8px;
		}
	}
	@media (max-width: 470px) {
		.stamps {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (max-width: 380px) {
		.journal-count :global(svg) {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.seal {
			transition: none;
		}
	}
</style>
