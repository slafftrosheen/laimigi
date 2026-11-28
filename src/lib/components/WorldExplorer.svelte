<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { asset } from '$app/paths';
	import { onMount, tick } from 'svelte';
	import { getMessages, type Locale, type LocationKey } from '#lib/i18n/index';
	import { atlasText } from '#lib/i18n/atlas';
	import { fieldActivities } from '#lib/i18n/field-activities';
	import { nextStation, readPlace } from '#lib/learning/atlas';
	import { createAtlasSound } from '#lib/learning/atlas-sound';
	import { openFieldJournal } from '#lib/learning/field-journal';
	import { AGE_BANDS, type AgeBand } from '#lib/types';
	import FieldActivity from './FieldActivity.svelte';
	import FieldJournal from './FieldJournal.svelte';
	import WorldMap from './WorldMap.svelte';
	import Icon from './Icon.svelte';

	let {
		locale,
		heroId,
		ageBand,
		contentLocale = locale
	}: {
		locale: Locale;
		heroId?: string;
		ageBand?: AgeBand;
		contentLocale?: Locale;
	} = $props();

	const art = {
		school: 'world/places/school.webp',
		observatory: 'world/places/observatory.webp',
		workshop: 'world/places/workshop.webp',
		library: 'world/places/library.webp',
		garden: 'world/places/garden.webp',
		tree: 'world/places/tree.webp'
	} as const;

	let t = $derived(atlasText[locale]);
	let m = $derived(getMessages(locale));
	let mounted = $state(false);
	let journal = $derived(openFieldJournal(heroId, mounted ? undefined : null));
	let selected = $derived(readPlace(page.url.searchParams.get('place')));
	let station = $derived(selected || nextStation($journal) || 'tree');
	let brief = $derived(fieldActivities[contentLocale][station]);
	let guestAge = $state<AgeBand>('7-9');
	let playing = $state<LocationKey | null>(null);
	let finished = $state(false);
	let soundOn = $state(false);
	let modal: HTMLDialogElement;
	let stationButton: HTMLButtonElement;
	let journalBlock: HTMLDivElement;
	const sound = createAtlasSound();

	onMount(() => {
		mounted = true;
		try {
			soundOn = localStorage.getItem('laimigi:atlas:sound') === 'on';
		} catch {
			/* Optional preference. */
		}
		return () => sound.close();
	});

	function toggleSound() {
		soundOn = !soundOn;
		if (soundOn) void sound.play('arrive');
		try {
			localStorage.setItem('laimigi:atlas:sound', soundOn ? 'on' : 'off');
		} catch {
			/* Current tab keeps its preference. */
		}
	}

	async function selectPlace(place: LocationKey, focusButton = false) {
		if (place !== selected) {
			const url = new URL(page.url.href);
			url.searchParams.set('place', place);
			url.hash = '';
			if (soundOn) void sound.play('arrive');
			await goto(url, { noScroll: true, keepFocus: true });
		}
		if (focusButton) stationButton?.focus();
	}

	async function launch() {
		finished = false;
		playing = station;
		if (soundOn) void sound.play('launch');
		if (!selected) await selectPlace(station);
		await tick();
		modal.showModal();
		modal.scrollTop = 0;
	}
	function collect(place: LocationKey) {
		journal.stamp(place);
		finished = true;
		if (soundOn) void sound.play('stamp');
	}

	async function continueJourney() {
		const next = nextStation($journal, playing ?? undefined);
		modal.close();
		if (next) await selectPlace(next, true);
		else journalBlock.focus();
	}
</script>

<div class="atlas-tools">
	<p><Icon name="compass" size={19} />{t.choose}</p>
	<div class="atlas-settings">
		{#if !ageBand}
			<label>
				<span>{t.age}</span>
				<select bind:value={guestAge}>
					{#each AGE_BANDS as band (band)}<option value={band}>
							{band.replace('-', '–')}
						</option>{/each}
				</select>
			</label>
		{/if}
		<button type="button" aria-label={t.sound} aria-pressed={soundOn} onclick={toggleSound}>
			<svg
				aria-hidden="true"
				viewBox="0 0 24 24"
				width="18"
				height="18"
				fill="none"
				stroke="currentColor"
				stroke-width="1.8"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="M11 5 6 9H3v6h3l5 4z" />
				{#if soundOn}<path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />{:else}<path
						d="m16 9 5 6m0-6-5 6"
					/>{/if}
			</svg>
			<span>{t.sound}</span><b>{soundOn ? t.on : t.off}</b>
		</button>
	</div>
</div>

<div class="atlas-grid">
	<WorldMap
		{locale}
		active={station}
		completed={$journal}
		onselect={(place) => void selectPlace(place)}
	/>
	<article class="station-card" data-place={station} aria-label={m[station]}>
		{#key station}
			<div class="station-art">
				<img src={asset(art[station])} alt="" />
				<span class="station-emblem"><Icon name={station} size={27} /></span>
			</div>
			<div class="station-description">
				<span class="station-name">{m[station]}</span>
				<h2 lang={contentLocale}>{brief.title}</h2>
				<p lang={contentLocale}>{brief.instruction}</p>
			</div>
		{/key}
		<div class="station-actions">
			<button class="launch" bind:this={stationButton} onclick={launch}>
				{$journal.includes(station) ? t.replay : t.play}<Icon name="arrow" size={20} />
			</button>
			{#if heroId && selected}
				<a href="#materials">{t.lessons}<Icon name="down" size={14} /></a>
			{/if}
		</div>
	</article>
</div>
<div class="journal-block" id="field-journal" tabindex="-1" bind:this={journalBlock}>
	<FieldJournal {locale} completed={$journal} onselect={(place) => void selectPlace(place, true)} />
	<p class="local-note">{t.local}</p>
</div>

<dialog
	class="expedition"
	bind:this={modal}
	onclose={() => {
		playing = null;
	}}
	aria-label={playing ? fieldActivities[contentLocale][playing].title : t.station}
>
	{#if playing}
		{@const current = playing}
		<div class="expedition-top">
			<span><Icon name={current} size={19} />{m[current]}</span>
			<button type="button" aria-label={t.close} onclick={() => modal.close()}>
				<Icon name="close" size={20} />
			</button>
		</div>
		<div class="activity-pad" lang={contentLocale}>
			{#key current}
				<FieldActivity
					location={current}
					locale={contentLocale}
					ageBand={ageBand ?? guestAge}
					oncomplete={() => collect(current)}
				/>
			{/key}
		</div>
		{#if finished}
			<div class="stamp-receipt">
				<span role="status"><Icon name="check" size={19} />{t.stamped}</span>
				<button type="button" onclick={continueJourney}>
					{nextStation($journal, current) ? t.next : t.complete}<Icon name="arrow" size={16} />
				</button>
			</div>
		{/if}
	{/if}
</dialog>

<style>
	.atlas-tools,
	.atlas-tools p,
	.atlas-settings,
	.atlas-settings button,
	.atlas-settings label,
	.station-actions a,
	.expedition-top,
	.expedition-top span,
	.stamp-receipt,
	.stamp-receipt span,
	.stamp-receipt button {
		display: flex;
		align-items: center;
	}
	.atlas-tools {
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 10px;
		margin-bottom: 12px;
		color: #e3ecde;
	}
	.atlas-tools p {
		gap: 9px;
		font-size: 0.88rem;
	}
	.atlas-tools p :global(svg) {
		color: #ffcc88;
	}
	.atlas-settings {
		flex-wrap: wrap;
		gap: 8px;
	}
	.atlas-settings button,
	.atlas-settings label {
		border: 1px solid #41626b;
		border-radius: 30px;
		background: #152f39;
		color: #f6efde;
		gap: 7px;
		padding: 0 12px;
		min-height: 44px;
		font-size: 0.76rem;
	}
	.atlas-settings select {
		cursor: pointer;
		appearance: auto;
		background: #152f39;
		color: #ffdd9e;
		border: none;
		font-weight: 700;
		min-height: 40px;
	}
	.atlas-settings button b {
		color: #ffdd9e;
	}
	.atlas-grid {
		display: grid;
		grid-template-columns: minmax(0, 2.3fr) minmax(245px, 1fr);
		align-items: stretch;
		gap: clamp(12px, 2vw, 26px);
	}
	.atlas-grid > :global(*) {
		min-width: 0;
	}
	.station-card {
		display: flex;
		flex-direction: column;
		align-self: stretch;
		background: #f7ebd1;
		color: #16383b;
		border-radius: 22px;
		border: 1px solid #a4b1a3;
		overflow: hidden;
	}
	.station-art {
		position: relative;
		min-height: 140px;
		aspect-ratio: 1.85;
		flex: 1;
		max-height: 290px;
	}
	.station-art img {
		display: block;
		width: 100%;
		height: 100%;
		position: absolute;
		object-fit: cover;
	}
	.station-emblem {
		position: absolute;
		bottom: -17px;
		left: 20px;
		width: 40px;
		height: 40px;
		border-radius: 12px;
		display: grid;
		place-items: center;
		color: #ffda83;
		background: #1c403d;
		border: 2px solid #f7ebd1;
		transform: rotate(-5deg);
	}
	.station-description {
		padding: 30px clamp(16px, 2.2vw, 30px) 14px;
		animation: arrive 0.25s ease-out both;
	}
	.station-name {
		color: #52665b;
		font-weight: 750;
		font-size: 0.75rem;
	}
	.station-description h2 {
		font: 650 clamp(1.6rem, 2.65vw, 2.65rem)/1.08 var(--font-display);
		margin: 8px 0 12px;
		letter-spacing: -0.04em;
	}
	.station-description p {
		color: #455952;
		font-size: 0.93rem;
		line-height: 1.5;
	}
	.station-actions {
		padding: 0 clamp(16px, 2.2vw, 30px) 22px;
		margin-top: auto;
	}
	.launch {
		display: flex;
		width: 100%;
		gap: 12px;
		align-items: center;
		justify-content: space-between;
		background: #183e3a;
		color: #fff3d8;
		min-height: 48px;
		padding: 10px 16px;
		font-weight: 700;
		border: none;
		border-radius: 13px;
		transition:
			background 0.16s,
			transform 0.16s;
	}
	.launch:hover {
		background: #25594b;
		transform: translateY(-1px);
	}
	.station-actions a {
		color: #36534b;
		gap: 6px;
		font-size: 0.8rem;
		min-height: 40px;
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.journal-block {
		margin: clamp(18px, 3vw, 38px) 0 0;
		scroll-margin-top: 18px;
	}
	.journal-block:focus-visible {
		outline: 2px solid #f9ce8d;
		outline-offset: 4px;
	}
	.local-note {
		text-align: end;
		color: #c6d7d4;
		margin: 11px 3px 0;
		font-size: 0.76rem;
	}
	.expedition {
		position: fixed;
		border: 1px solid #537079;
		border-radius: 22px;
		padding: 0;
		background: #f7f2e6;
		color: #213d38;
		width: min(640px, calc(100% - 24px));
		max-height: min(88dvh, 880px);
		box-shadow: 0 28px 85px #040e21a3;
		overflow: auto;
		overscroll-behavior: contain;
	}
	.expedition[open] {
		animation: enter 0.2s ease-out both;
	}
	.expedition::backdrop {
		background: #051322ce;
	}
	.expedition-top {
		justify-content: space-between;
		padding: 6px 12px 6px 20px;
		background: #15323b;
		color: #fceacc;
		position: sticky;
		z-index: 3;
		top: 0;
	}
	.expedition-top span,
	.stamp-receipt span {
		gap: 9px;
		font-weight: 700;
		font-size: 0.85rem;
	}
	.expedition-top button {
		background: #244751;
		color: #fff2d0;
		border: 1px solid #577278;
		border-radius: 50%;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
	}
	.activity-pad {
		padding: clamp(10px, 2vw, 18px);
	}
	.stamp-receipt {
		padding: 13px 18px;
		justify-content: space-between;
		gap: 8px;
		flex-wrap: wrap;
		background: #dcead5;
		color: #284d37;
	}
	.stamp-receipt button {
		background: #194b3f;
		color: #fff9e7;
		border: 0;
		border-radius: 9px;
		padding: 10px;
		min-height: 44px;
		font-size: 0.82rem;
		gap: 6px;
	}
	@keyframes arrive {
		from {
			opacity: 0.35;
			transform: translateY(4px);
		}
	}
	@keyframes enter {
		from {
			opacity: 0;
			transform: translateY(9px);
		}
	}
	@media (max-width: 760px) {
		.atlas-grid {
			grid-template-columns: 1fr;
		}
		.station-card {
			display: grid;
			grid-template-columns: minmax(88px, 0.64fr) minmax(0, 1.36fr);
			border-radius: 16px;
		}
		.station-art {
			grid-row: span 2;
			height: 100%;
			width: 100%;
			aspect-ratio: auto;
			min-height: 160px;
			max-height: none;
		}
		.station-emblem {
			bottom: 9px;
			left: 8px;
		}
		.station-description {
			padding: 14px 14px 8px;
		}
		.station-description h2 {
			font-size: 1.5rem;
			margin: 4px 0 7px;
		}
		.station-description p {
			font-size: 0.83rem;
		}
		.station-actions {
			padding: 0 14px 14px;
		}
		.launch {
			font-size: 0.86rem;
			min-height: 44px;
			padding: 8px 11px;
		}
	}
	@media (max-width: 430px) {
		.atlas-tools {
			gap: 6px;
		}
		.atlas-tools p {
			flex: 1 1 100%;
		}
		.atlas-settings {
			gap: 6px;
		}
		.atlas-settings button,
		.atlas-settings label {
			padding: 0 9px;
		}
		.station-card {
			grid-template-columns: 28% minmax(0, 1fr);
		}
	}
</style>
