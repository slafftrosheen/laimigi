<script lang="ts">
	import FireflyPond from './FireflyPond.svelte';
	import TrailGuide from './TrailGuide.svelte';
	import { gameTip } from '#lib/i18n/guide';
	import { useWorldLight } from '#lib/learning/world-light.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { asset, resolve } from '$app/paths';
	import { onMount, tick } from 'svelte';
	import { SvelteMap, SvelteURL } from 'svelte/reactivity';
	import { formatMessage, getMessages, type Locale, type LocationKey } from '#lib/i18n/index';
	import { atlasText } from '#lib/i18n/atlas';
	import { atlasProgressText } from '#lib/i18n/atlas-progress';
	import { nightCrossingText } from '#lib/i18n/night-crossing';
	import { riverText } from '#lib/i18n/river-expedition';
	import { archiveText } from '#lib/i18n/river-archive';
	import { surveyText } from '#lib/i18n/river-survey';
	import { signalText } from '#lib/i18n/signal-workshop';
	import { questCopy, stationCopy } from '#lib/i18n/quests';
	import { fieldBrief } from '#lib/i18n/field-brief';
	import { nextStation, readAtlasAge, readPlace, setAtlasAge } from '#lib/learning/atlas';
	import { createAtlasSound } from '#lib/learning/atlas-sound';
	import {
		exchangeAtlasMarks,
		openAtlasSync,
		type AtlasSyncStatus
	} from '#lib/learning/atlas-sync';
	import SkyHarbour from './SkyHarbour.svelte';
	import { pondMarks } from '#lib/learning/pond';
	import { browserStorage, openJournalMarks } from '#lib/learning/journal-marks';
	import { openFieldJournal } from '#lib/learning/field-journal';
	import { crossingOpen, openCrossingLog } from '#lib/learning/night-crossing';
	import { openSignalLog } from '#lib/learning/signal-workshop';
	import { openRiverArchive } from '#lib/learning/river-archive';
	import {
		openRiverSurvey,
		surveyMark,
		surveyRounds,
		type SurveyRound
	} from '#lib/learning/river-survey';
	import { riverExpedition, type RiverChapter } from '#lib/learning/river-expedition';
	import { fieldMark, openFieldMastery } from '#lib/learning/field-mastery';
	import {
		quests,
		questRoute,
		openQuestRecord,
		readQuest,
		type QuestId
	} from '#lib/learning/quests';
	import { AGE_BANDS, LOCATIONS, type AgeBand, type ChildProfile } from '#lib/types';
	import AtlasAgePicker from './AtlasAgePicker.svelte';
	import BeaconChamber from './BeaconChamber.svelte';
	import MoonGarden from './MoonGarden.svelte';
	import NightCrossing from './NightCrossing.svelte';
	import NightFerry from './NightFerry.svelte';
	import SignalLanding from './SignalLanding.svelte';
	import RiverExpedition from './RiverExpedition.svelte';
	import RiverArchive from './RiverArchive.svelte';
	import RiverSurvey from './RiverSurvey.svelte';
	import Emblem from './Emblem.svelte';
	import RangerCamp from './RangerCamp.svelte';
	import MailRun from './MailRun.svelte';
	import SignalWorkshop from './SignalWorkshop.svelte';
	import QuestBook from './QuestBook.svelte';
	import FieldActivity from './FieldActivity.svelte';
	import FieldJournal from './FieldJournal.svelte';
	import WorldMap from './WorldMap.svelte';
	import Icon from './Icon.svelte';

	let {
		locale,
		heroId,
		avatar,
		ageBand,
		contentLocale = locale
	}: {
		locale: Locale;
		heroId?: string;
		avatar?: ChildProfile['avatar'];
		ageBand?: AgeBand;
		contentLocale?: Locale;
	} = $props();

	const chambers = { beacon: BeaconChamber, greenhouse: MoonGarden, ferry: NightFerry } as const;
	type Finale = keyof typeof chambers | 'signal' | 'archive';
	type Scene = LocationKey | Finale | 'survey';

	function isFinale(value: string | null): value is Finale {
		return value === 'beacon' || value === 'greenhouse' || riverAnchor(value) !== '';
	}

	function riverAnchor(place: string | null) {
		switch (place) {
			case 'ferry':
				return 'night-crossing';
			case 'signal':
				return 'signal-workshop';
			case 'archive':
				return 'river-archive';
			default:
				return '';
		}
	}

	let t = $derived(atlasText[locale]);
	let m = $derived(getMessages(locale));
	let mounted = $state(false);
	let atlasSync = $state.raw<ReturnType<typeof openAtlasSync>>();
	let syncStatus = $state<AtlasSyncStatus>('syncing');
	let syncCopy = $derived(atlasProgressText[locale]);
	let markStorage = $derived(mounted ? atlasSync?.storage : null);
	let pondLog = $derived(openJournalMarks('firefly-pond', pondMarks, heroId, markStorage));
	let journal = $derived(openFieldJournal(heroId, markStorage));
	let mastery = $derived(openFieldMastery(heroId, markStorage));
	let band = $derived(ageBand ?? readAtlasAge(page.url.searchParams.get('age')));
	let level = $derived(AGE_BANDS.indexOf(band));
	let nextBand = $derived(AGE_BANDS[level + 1]);
	let bandStamps = $derived(LOCATIONS.filter((site) => $mastery.includes(fieldMark(site, band))));
	let beacon = $derived(openQuestRecord('beacon', heroId, markStorage));
	let garden = $derived(openQuestRecord('moon-garden', heroId, markStorage));
	let ferryLog = $derived(openCrossingLog(heroId, markStorage));
	let signalLog = $derived(openSignalLog(heroId, markStorage));
	let archiveLog = $derived(openRiverArchive(heroId, markStorage));
	let surveyLog = $derived(openRiverSurvey(heroId, markStorage));
	let filedSurveys = $derived(
		surveyRounds.filter((round) => $surveyLog.includes(surveyMark(band, round)))
	);
	let surveyCopy = $derived(surveyText[locale]);
	let routes = $derived({
		beacon: questRoute('beacon', $journal),
		'moon-garden': questRoute('moon-garden', $journal)
	});
	let cleared = $derived({
		beacon: routes.beacon.ready && $beacon,
		'moon-garden': routes['moon-garden'].ready && $garden
	});
	let placeParam = $derived(page.url.searchParams.get('place'));
	let ferryOpen = $derived(crossingOpen(cleared));
	let ferryText = $derived(nightCrossingText[locale]);
	let workshopText = $derived(signalText[locale]);
	let archiveCopy = $derived(archiveText[locale]);
	let signalOpen = $derived(ferryOpen && $ferryLog.includes(band));
	let signalState: 'locked' | 'ready' | 'lit' = $derived(
		!signalOpen ? 'locked' : $signalLog.includes(band) ? 'lit' : 'ready'
	);
	let archiveOpen = $derived(signalOpen && $signalLog.includes(band));
	let archiveState: 'locked' | 'ready' | 'lit' = $derived(
		!archiveOpen ? 'locked' : $archiveLog.includes(band) ? 'lit' : 'ready'
	);
	let expedition = $derived(
		riverExpedition(routes, cleared, {
			sailed: $ferryLog.includes(band),
			signalled: $signalLog.includes(band),
			archived: $archiveLog.includes(band)
		})
	);
	let expeditionDestination = $derived.by(() => {
		const chapter = expedition.next;
		if (chapter === 'beacon' || chapter === 'moon-garden') {
			const next = routes[chapter].next;
			return next ? m[next] : landmark(quests[chapter].finale).name;
		}
		return chapter ? landmark(chapter).name : '';
	});
	let selected = $derived(readPlace(placeParam));
	let selectedFinale = $derived(isFinale(placeParam) ? placeParam : null);
	let storyEntry = $derived(
		riverAnchor(placeParam) ? null : readQuest(page.url.searchParams.get('trail'))
	);
	let questId: QuestId = $derived(
		selectedFinale === 'greenhouse'
			? 'moon-garden'
			: selectedFinale === 'beacon'
				? 'beacon'
				: (storyEntry ?? 'beacon')
	);
	let route = $derived(routes[questId]);
	let storyCopy = $derived(questCopy(contentLocale, questId));
	let stageCopy = $derived(questCopy(locale, questId));
	let enterLabel = $derived(questId === 'beacon' ? t.enterBeacon : t.enterGreenhouse);
	let station = $derived(selected || (storyEntry && route.next) || nextChallenge() || 'tree');
	let brief = $derived(fieldBrief(contentLocale, station, level));
	function landmark(site: Finale) {
		if (site === 'ferry') {
			const copy = nightCrossingText[contentLocale];
			const sailed = ferryOpen && $ferryLog.includes(band);
			return {
				name: ferryText.site,
				title: copy.title,
				image: asset('world/night-ferry.webp'),
				summary: sailed ? copy.done : ferryOpen ? copy.ready : copy.locked,
				icon: 'ferry',
				action: sailed ? ferryText.replay : ferryOpen ? ferryText.sail : ferryText.view,
				glowing: ferryOpen && $ferryLog.length > 0,
				arrival: ferryText.arrival,
				returnMap: ferryText.returnMap
			};
		}
		if (site === 'signal') {
			const copy = signalText[contentLocale];
			return {
				name: workshopText.title,
				title: copy.title,
				image: asset('world/signal-workshop.webp'),
				summary: signalState === 'lit' ? copy.done : copy[signalState],
				icon: 'signal',
				action:
					signalState === 'lit'
						? workshopText.replay
						: signalOpen
							? workshopText.enter
							: workshopText.view,
				glowing: signalState === 'lit',
				arrival: workshopText.earned,
				returnMap: workshopText.returnMap
			};
		}
		if (site === 'archive') {
			const copy = archiveText[contentLocale];
			return {
				name: archiveCopy.title,
				title: copy.title,
				image: asset('world/river-archive.webp'),
				summary: archiveState === 'lit' ? copy.done : copy[archiveState],
				icon: 'cartography',
				action:
					archiveState === 'lit'
						? archiveCopy.replay
						: archiveOpen
							? archiveCopy.enter
							: archiveCopy.workshop,
				glowing: archiveState === 'lit',
				arrival: archiveCopy.earned,
				returnMap: archiveCopy.returnMap
			};
		}
		const isBeacon = site === 'beacon';
		const id = isBeacon ? 'beacon' : 'moon-garden';
		const copy = questCopy(contentLocale, id);
		return {
			name: isBeacon ? t.beacon : t.greenhouse,
			title: copy.title,
			image: asset(quests[id].image),
			summary: cleared[id] ? copy.done : routes[id].ready ? copy.ready : copy.intro,
			icon: isBeacon ? 'spark' : 'garden',
			action: routes[id].ready ? (isBeacon ? t.enterBeacon : t.enterGreenhouse) : t.viewTrail,
			glowing: cleared[id],
			arrival: isBeacon ? t.beaconLit : t.blooming,
			returnMap: isBeacon ? t.seeBeacon : t.seeGarden
		};
	}
	const light = useWorldLight();
	let featured = $derived(
		selectedFinale
			? landmark(selectedFinale)
			: {
					name: m[station],
					title: brief.title,
					image: light.place(station),
					summary: brief.instruction,
					icon: station,
					action: bandStamps.includes(station) ? t.replay : t.play
				}
	);
	let playing = $state<Scene | null>(null);
	let initialRound = $state(0);
	const nextPracticeRound = new SvelteMap<string, number>();
	let questStep = $state<LocationKey | null>(null);
	let finished = $state(false);
	let soundOn = $state(false);
	let modal: HTMLDialogElement;
	let sceneHeading = $state<HTMLSpanElement>();
	let stationButton: HTMLButtonElement;
	let journalBlock: HTMLDivElement;
	let storyBlock: HTMLDivElement;
	let ferryBlock: HTMLDivElement;
	let signalBlock: HTMLDivElement;
	let expeditionBlock: HTMLDivElement;
	let surveyButton = $state<HTMLButtonElement>();
	const surveyHeading = $props.id();
	let atlasGrid: HTMLDivElement;
	const sound = createAtlasSound();

	onMount(() => {
		const sync = heroId
			? openAtlasSync(
					heroId,
					browserStorage(),
					(marks) => exchangeAtlasMarks(resolve('/play/[heroId]/journal', { heroId }), marks),
					(status) => (syncStatus = status)
				)
			: undefined;
		atlasSync = sync;
		mounted = true;
		if (sync) {
			sync.refresh();
			window.addEventListener('focus', sync.refresh);
			window.addEventListener('online', sync.refresh);
			window.addEventListener('storage', sync.onStorage);
		}
		try {
			soundOn = localStorage.getItem('laimigi:atlas:sound') === 'on';
		} catch {
			/* Optional preference. */
		}
		return () => {
			sound.close();
			if (!sync) return;
			window.removeEventListener('focus', sync.refresh);
			window.removeEventListener('online', sync.refresh);
			window.removeEventListener('storage', sync.onStorage);
			sync.close();
		};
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

	function navigateAtlas(url: URL, replace = false) {
		// The current URL already includes the deployment base and the active hero path.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		return goto(url, { replace, reset: false });
	}

	async function selectPlace(
		place: Scene,
		focusButton = false,
		story: QuestId | null = null,
		playArrival = true
	) {
		const anchor = riverAnchor(place);
		if (
			place !== placeParam ||
			(story && story !== storyEntry) ||
			(anchor && page.url.searchParams.has('trail'))
		) {
			const url = new SvelteURL(page.url.href);
			url.searchParams.set('place', place);
			if (story) url.searchParams.set('trail', story);
			if (anchor) url.searchParams.delete('trail');
			url.hash = anchor;
			if (playArrival && soundOn) void sound.play('arrive');
			await navigateAtlas(url);
		}
		if (focusButton) stationButton?.focus();
	}

	async function selectQuest(id: QuestId) {
		if (id === questId && storyEntry === id && !placeParam) return;
		const url = new SvelteURL(page.url.href);
		url.searchParams.set('trail', id);
		url.searchParams.delete('place');
		url.hash = quests[id].anchor;
		await navigateAtlas(url);
	}

	function focusSection(section: HTMLElement) {
		section.focus({ preventScroll: true });
		section.scrollIntoView({ block: 'nearest' });
	}

	async function visitShore(id: QuestId) {
		if (modal.open) closeScene();
		await selectQuest(id);
		focusSection(storyBlock);
	}

	async function showScene(scene: Scene) {
		finished = false;
		if (scene === 'ferry' || scene === 'signal' || scene === 'archive') {
			const completed =
				scene === 'ferry' ? $ferryLog : scene === 'signal' ? $signalLog : $archiveLog;
			initialRound = completed.includes(band)
				? (nextPracticeRound.get(`${heroId ?? ''}/${scene}/${band}`) ?? 1)
				: 0;
		} else if (scene !== 'survey' && !isFinale(scene)) initialRound = practiceRound(scene, band);
		playing = scene;
		if (soundOn) void sound.play('launch');
		await tick();
		if (playing !== scene) return;
		if (!modal.open) modal.showModal();
		modal.scrollTop = 0;
		sceneHeading?.focus({ preventScroll: true });
	}

	async function openStation(place: LocationKey, story: QuestId | null = null) {
		await selectPlace(place, false, story, false);
		if (placeParam !== place || (story && storyEntry !== story)) return;
		questStep = story ? place : null;
		await showScene(place);
	}

	async function openFinale(id: QuestId) {
		const site = quests[id].finale;
		await selectPlace(site, false, id, false);
		if (selectedFinale !== site) return;
		if (!routes[id].ready) {
			focusSection(storyBlock);
			return;
		}
		questStep = null;
		await showScene(site);
	}

	async function openFerry() {
		await selectPlace('ferry', false, null, false);
		if (selectedFinale !== 'ferry') return;
		if (!ferryOpen) {
			if (modal.open) closeScene();
			focusSection(ferryBlock);
			return;
		}
		questStep = null;
		await showScene('ferry');
	}

	async function openSignal() {
		await selectPlace('signal', false, null, false);
		if (selectedFinale !== 'signal') return;
		if (!signalOpen) {
			if (modal.open) closeScene();
			focusSection(signalBlock);
			return;
		}
		questStep = null;
		await showScene('signal');
	}

	async function openArchive() {
		await selectPlace('archive', false, null, false);
		if (selectedFinale !== 'archive') return;
		if (!archiveOpen) {
			if (modal.open) closeScene();
			stationButton?.focus();
			return;
		}
		questStep = null;
		await showScene('archive');
	}

	async function openSurvey() {
		if (!mounted || expedition.next !== null) return;
		questStep = null;
		await showScene('survey');
	}

	function fileSurvey(round: SurveyRound) {
		if (playing !== 'survey' || expedition.next !== null) return;
		surveyLog.mark(surveyMark(band, round));
		if (soundOn) void sound.play('stamp');
	}

	function resumeRiver(chapter: RiverChapter) {
		if (chapter === 'ferry') return openFerry();
		if (chapter === 'signal') return openSignal();
		if (chapter === 'archive') return openArchive();
		const next = routes[chapter].next;
		return next ? openStation(next, chapter) : openFinale(chapter);
	}

	function openFeatured() {
		switch (selectedFinale) {
			case 'ferry':
				return openFerry();
			case 'signal':
				return openSignal();
			case 'archive':
				return archiveOpen ? openArchive() : openSignal();
			case 'beacon':
			case 'greenhouse':
				return openFinale(questId);
			default:
				return openStation(station, storyEntry && station === route.next ? questId : null);
		}
	}

	function completeLandmark(site: Finale, round = 0) {
		if (playing !== site || !modal.open || finished) return;
		if (site === 'ferry') {
			if (!ferryOpen) {
				closeScene();
				focusSection(ferryBlock);
				return;
			}
			ferryLog.arrive(band, cleared);
			nextPracticeRound.set(`${heroId ?? ''}/ferry/${band}`, round + 1);
			if (soundOn) void sound.play('harbour');
			finished = true;
			return;
		}
		if (site === 'signal') {
			if (!signalOpen) {
				closeScene();
				focusSection(signalBlock);
				return;
			}
			signalLog.mark(band);
			nextPracticeRound.set(`${heroId ?? ''}/signal/${band}`, round + 1);
			if (soundOn) void sound.play('stamp');
			finished = true;
			return;
		}
		if (site === 'archive') {
			if (!archiveOpen) {
				closeScene();
				focusSection(expeditionBlock);
				return;
			}
			archiveLog.mark(band);
			nextPracticeRound.set(`${heroId ?? ''}/archive/${band}`, round + 1);
			if (soundOn) void sound.play('stamp');
			finished = true;
			return;
		}
		const id = site === 'beacon' ? 'beacon' : 'moon-garden';
		if (!routes[id].ready) {
			closeScene();
			focusSection(storyBlock);
			return;
		}
		const record = site === 'beacon' ? beacon : garden;
		record.finish($journal);
		finished = true;
		if (soundOn) void sound.play(site === 'beacon' ? 'beacon' : 'bloom');
	}
	function closeScene() {
		const fromSurvey = playing === 'survey';
		playing = null;
		questStep = null;
		if (modal?.open) modal.close();
		if (fromSurvey) surveyButton?.focus();
	}

	function returnToMap(site: Finale) {
		closeScene();
		atlasGrid.querySelector<HTMLButtonElement>(`[data-site="${site}"]`)?.focus();
	}
	function practiceRound(place: LocationKey, age: AgeBand) {
		const mark = fieldMark(place, age);
		return $mastery.includes(mark) ? (nextPracticeRound.get(`${heroId ?? ''}/${mark}`) ?? 1) : 0;
	}

	function collect(place: LocationKey, round: number) {
		journal.stamp(place);
		mastery.earn(place, band);
		nextPracticeRound.set(`${heroId ?? ''}/${fieldMark(place, band)}`, round + 1);
		finished = true;
		if (soundOn) void sound.play('stamp');
	}

	function nextChallenge(current?: LocationKey) {
		return nextStation($journal, current) ?? nextStation(bandStamps, current);
	}

	async function tryNextBand() {
		if (ageBand || !nextBand || !playing || playing === 'survey' || isFinale(playing)) return;
		initialRound = practiceRound(playing, nextBand);
		await navigateAtlas(setAtlasAge(page.url, nextBand), true);
		finished = false;
		modal.scrollTop = 0;
		sceneHeading?.focus({ preventScroll: true });
	}

	async function continueJourney() {
		if (questStep) {
			if (route.next) await openStation(route.next, questId);
			else await openFinale(questId);
			return;
		}
		const next = nextChallenge(
			playing && playing !== 'survey' && !isFinale(playing) ? playing : undefined
		);
		closeScene();
		if (next) await selectPlace(next, true);
		else journalBlock.focus();
	}
</script>

<svelte:window
	onpopstate={() => {
		if (modal?.open) closeScene();
	}}
/>

<div class="atlas-tools">
	<p><Icon name="compass" size={19} />{t.choose}</p>
	<div class="atlas-settings">
		{#if !ageBand}
			<AtlasAgePicker {locale} />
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

<div class="atlas-grid" bind:this={atlasGrid}>
	<WorldMap
		{locale}
		{avatar}
		beaconState={cleared.beacon ? 'lit' : routes.beacon.ready ? 'ready' : 'locked'}
		greenhouseState={cleared['moon-garden']
			? 'lit'
			: routes['moon-garden'].ready
				? 'ready'
				: 'locked'}
		onbeacon={() => void openFinale('beacon')}
		ongreenhouse={() => void openFinale('moon-garden')}
		ferryState={!ferryOpen ? 'locked' : $ferryLog.length ? 'lit' : 'ready'}
		onferry={() => void openFerry()}
		{signalState}
		onsignal={() => void openSignal()}
		{archiveState}
		onarchive={() => void openArchive()}
		active={selectedFinale ?? station}
		completed={$journal}
		onselect={(place) => void selectPlace(place)}
	/>
	<article
		class="station-card"
		data-place={selectedFinale ?? station}
		id={selectedFinale === 'archive' ? 'river-archive' : undefined}
		aria-label={featured.name}
	>
		{#key featured.image}
			<div
				class="station-art"
				class:ferry-art={selectedFinale === 'ferry'}
				class:signal-art={selectedFinale === 'signal' || selectedFinale === 'archive'}
			>
				<img src={featured.image} alt="" />
				<span class="station-emblem"><Icon name={featured.icon} size={27} /></span>
			</div>
			<div class="station-description">
				<span class="station-name">{featured.name}</span>
				<h2 lang={contentLocale}>{featured.title}</h2>
				<p lang={contentLocale}>{featured.summary}</p>
			</div>
		{/key}
		<div class="station-actions">
			<button class="launch" disabled={!mounted} bind:this={stationButton} onclick={openFeatured}>
				{featured.action}<Icon name="arrow" size={20} />
			</button>
			{#if heroId && selected}
				<a href="#materials">{t.lessons}<Icon name="down" size={14} /></a>
			{/if}
		</div>
	</article>
</div>
{#key (heroId ?? 'guest') + band}
	<SkyHarbour
		{locale}
		{contentLocale}
		{band}
		{avatar}
		{heroId}
		{mounted}
		storage={markStorage}
		stations={bandStamps.length}
		flight={$pondLog.includes(`${band}/flight`)}
		lanterns={$pondLog.includes(`${band}/lanterns`)}
		play={(cue) => {
			if (soundOn) void sound.play(cue);
		}}
	/>
	<FireflyPond
		{locale}
		{contentLocale}
		{band}
		log={pondLog}
		{avatar}
		{mounted}
		play={(cue) => {
			if (soundOn) void sound.play(cue);
		}}
	/>
	<RangerCamp {avatar} {locale} {contentLocale} {heroId} {band} {mounted} storage={markStorage} />
	<MailRun {avatar} {locale} {contentLocale} {heroId} {band} {mounted} storage={markStorage} />
{/key}
<div class="story-block" id="river-expedition" tabindex="-1" bind:this={expeditionBlock}>
	<RiverExpedition
		{locale}
		{band}
		{mounted}
		progress={expedition}
		nextPlace={expeditionDestination}
		onvisit={resumeRiver}
	/>
</div>
<section class="story-block survey-card" id="river-survey" aria-labelledby={surveyHeading}>
	<img src={asset('world/river-survey.webp')} width="648" height="352" alt="" loading="lazy" />
	<div>
		<h2 id={surveyHeading}>{surveyCopy.title}</h2>
		<p lang={contentLocale}>{surveyText[contentLocale].intro}</p>
		{#if expedition.next === null}
			<p class="survey-progress">
				{formatMessage(heroId ? surveyCopy.heroProgress : surveyCopy.progress, {
					count: filedSurveys.length,
					total: surveyRounds.length
				})}
			</p>
			<button class="launch" type="button" bind:this={surveyButton} onclick={openSurvey}>
				{surveyCopy.open}<Icon name="arrow" size={18} />
			</button>
		{:else}
			<p class="survey-progress"><Icon name="lock" size={17} />{surveyCopy.locked}</p>
		{/if}
	</div>
</section>
<div class="story-block" id={quests[questId].anchor} tabindex="-1" bind:this={storyBlock}>
	<QuestBook
		{locale}
		selected={questId}
		completed={$journal}
		finished={cleared}
		onselect={selectQuest}
		onstation={(place) => void openStation(place, questId)}
		onfinale={() => void openFinale(questId)}
	/>
</div>
<div class="story-block" id="night-crossing" tabindex="-1" bind:this={ferryBlock}>
	<NightCrossing
		{locale}
		{contentLocale}
		ageBand={band}
		{cleared}
		sailed={$ferryLog}
		onquest={visitShore}
		onboard={openFerry}
	/>
</div>
<div class="story-block" id="signal-workshop" tabindex="-1" bind:this={signalBlock}>
	<SignalLanding
		{locale}
		{contentLocale}
		{mounted}
		state={signalState}
		onopen={openSignal}
		onferry={openFerry}
	/>
</div>
<div class="journal-block" id="field-journal" tabindex="-1" bind:this={journalBlock}>
	<FieldJournal
		{locale}
		completed={$journal}
		ageBand={band}
		mastery={$mastery}
		onselect={(place) => void selectPlace(place, true)}
	/>
	{#if heroId}
		<div class="journal-sync">
			<p class="local-note" role="status" data-atlas-sync={syncStatus}>{syncCopy[syncStatus]}</p>
			{#if syncStatus === 'local'}
				<button type="button" class="journal-retry" onclick={() => atlasSync?.refresh()}>
					{syncCopy.retry}
				</button>
			{/if}
		</div>
	{:else}
		<p class="local-note">{t.local}</p>
	{/if}
</div>

<dialog
	class="expedition"
	bind:this={modal}
	oncancel={(event) => {
		event.preventDefault();
		closeScene();
	}}
	aria-label={playing === 'survey'
		? surveyCopy.title
		: isFinale(playing)
			? landmark(playing).name
			: playing
				? fieldBrief(contentLocale, playing, level).title
				: t.station}
>
	{#if playing}
		{@const current = playing}
		<div class="expedition-top">
			<span tabindex="-1" bind:this={sceneHeading}>
				{#if current === 'survey'}
					<Icon name="eye" size={19} />{surveyCopy.title}
				{:else}
					<Icon name={isFinale(current) ? landmark(current).icon : current} size={19} />{isFinale(
						current
					)
						? landmark(current).name
						: m[current]}
				{/if}
			</span>
			<button type="button" aria-label={t.close} onclick={() => closeScene()}>
				<Icon name="close" size={20} />
			</button>
		</div>
		{#key `${current}:${band}`}
			<TrailGuide
				{avatar}
				{locale}
				{contentLocale}
				topic={gameTip(current, band)}
				scene={current === 'survey'
					? asset('world/river-survey.webp')
					: isFinale(current)
						? landmark(current).image
						: light.place(current)}
				glowing={isFinale(current) && landmark(current).glowing}
				success={finished || (current === 'survey' && filedSurveys.length === surveyRounds.length)}
			/>
		{/key}
		{#if current === 'survey'}
			<div class="activity-pad" lang={contentLocale}>
				{#key band}
					<RiverSurvey
						locale={contentLocale}
						ageBand={band}
						filed={filedSurveys}
						onfile={fileSurvey}
						ondone={() => {
							closeScene();
							focusSection(expeditionBlock);
						}}
					/>
				{/key}
			</div>
		{:else if isFinale(current)}
			{@const chapter = landmark(current)}
			{#if current === 'signal' || current === 'archive'}
				{@const Board = current === 'signal' ? SignalWorkshop : RiverArchive}
				<div class="activity-pad" lang={contentLocale}>
					{#key band}
						<Board
							{heroId}
							locale={contentLocale}
							ageBand={band}
							{initialRound}
							oncomplete={(round) => completeLandmark(current, round)}
							onrestart={() => (finished = false)}
						/>
					{/key}
				</div>
			{:else}
				{@const Game = chambers[current]}
				<div class="activity-pad" lang={contentLocale}>
					<Game
						locale={contentLocale}
						ageBand={band}
						{...current === 'ferry' ? { initialRound } : {}}
						oncomplete={(round?: number) => completeLandmark(current, round)}
						onrestart={() => (finished = false)}
					/>
				</div>
			{/if}
			{#if finished}
				<div class="stamp-receipt" class:beacon-receipt={current === 'beacon'}>
					<span role="status">
						<Emblem {avatar} happy size={48} />{chapter.arrival}
					</span>
					<button type="button" onclick={() => returnToMap(current)}>
						{chapter.returnMap}<Icon name="arrow" size={16} />
					</button>
					{#if current === 'ferry' && signalOpen}
						<button type="button" class="next-band" onclick={openSignal}>
							<Icon name="signal" size={17} />{workshopText.enter}
						</button>
					{:else if current === 'signal' && archiveOpen}
						<button type="button" class="next-band" onclick={openArchive}>
							<Icon name="cartography" size={17} />{archiveCopy.enter}
						</button>
					{:else if current === 'archive'}
						<button type="button" class="next-band" onclick={openSurvey}>
							<Icon name="eye" size={17} />{surveyCopy.open}
						</button>
						<button
							type="button"
							class="next-band"
							onclick={() => {
								closeScene();
								focusSection(expeditionBlock);
							}}
						>
							{riverText[locale].title}<Icon name="arrow" size={16} />
						</button>
					{:else if current === 'beacon' || current === 'greenhouse'}
						{#if ferryOpen}
							<button type="button" class="next-band" onclick={openFerry}>
								<Icon name="ferry" size={17} />{ferryText.sail}
							</button>
						{:else}
							{@const otherShore = current === 'beacon' ? 'moon-garden' : 'beacon'}
							<button type="button" class="next-band" onclick={() => visitShore(otherShore)}>
								{questCopy(locale, otherShore).title}<Icon name="arrow" size={16} />
							</button>
						{/if}
					{/if}
				</div>
			{/if}
		{:else}
			{#if questStep}
				<div class="quest-brief" lang={contentLocale}>
					<Icon name="compass" size={22} />
					<div>
						<strong>{storyCopy.title}</strong>
						<p>{stationCopy(contentLocale, questStep).goal}</p>
					</div>
				</div>
			{/if}
			<div class="activity-pad" lang={contentLocale}>
				{#key current}
					<FieldActivity
						location={current}
						locale={contentLocale}
						ageBand={band}
						{initialRound}
						oncomplete={(round) => collect(current, round)}
						onrestart={() => (finished = false)}
					/>
				{/key}
			</div>
			{#if finished}
				<div class="stamp-receipt">
					<span role="status">
						<Emblem {avatar} happy size={48} />{questStep
							? stationCopy(locale, questStep).item + ' · ' + stageCopy.collected
							: t.stamped}
					</span>
					<button type="button" onclick={continueJourney}>
						{questStep
							? route.next
								? formatMessage(t.goTo, { place: m[route.next] })
								: enterLabel
							: nextChallenge(current)
								? t.next
								: t.complete}<Icon name="arrow" size={16} />
					</button>
					{#if !ageBand && nextBand}
						<button type="button" class="next-band" onclick={tryNextBand}>
							{formatMessage(t.tryBand, { band: nextBand.replace('-', '–') })}
						</button>
					{/if}
				</div>
			{/if}
		{/if}
	{/if}
</dialog>

<style>
	.survey-card {
		display: grid;
		grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr);
		overflow: hidden;
		border: 1px solid #d5dacb;
		border-radius: 24px;
		background: var(--play-cream);
		color: var(--play-ink);
		font-family: var(--font-play-body);
	}
	.survey-card img {
		display: block;
		width: 100%;
		height: 100%;
		max-height: 235px;
		object-fit: cover;
	}
	.survey-card > div {
		align-self: center;
		padding: clamp(14px, 3vw, 28px);
	}
	.survey-card h2 {
		margin: 0;
		font: 800 clamp(1.45rem, 3.2vw, 2.45rem) / 1.1 var(--font-play-display);
	}
	.survey-card p {
		margin: 5px 0 0;
		line-height: 1.45;
	}
	.survey-card .survey-progress {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 0.875rem;
		color: var(--play-muted);
		margin-top: 12px;
	}
	.survey-card button {
		margin-top: 10px;
	}
	@media (max-width: 560px) {
		.survey-card {
			grid-template-columns: 1fr;
		}
		.survey-card img {
			max-height: 120px;
		}
	}
	.story-block {
		margin-top: clamp(16px, 2.4vw, 28px);
		scroll-margin-top: 16px;
	}
	.story-block:focus-visible {
		outline: 2px solid #ffd28d;
		outline-offset: 4px;
		border-radius: 18px;
	}
	.quest-brief {
		display: flex;
		gap: 12px;
		align-items: center;
		background: #e2ead9;
		padding: 12px 18px;
		color: #253f38;
	}
	.quest-brief :global(svg) {
		flex: none;
	}
	.quest-brief strong {
		font-size: 0.82rem;
	}
	.quest-brief p {
		font-size: 0.86rem;
		line-height: 1.4;
		margin: 2px 0 0;
	}
	.ferry-art img {
		object-position: 63% 46%;
	}
	.station-art.signal-art {
		background: var(--play-cream);
	}
	.signal-art img {
		object-fit: contain;
	}
	.stamp-receipt.beacon-receipt {
		background: #ffe5a7;
	}
	.atlas-tools,
	.atlas-tools p,
	.atlas-settings,
	.atlas-settings button,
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
	.atlas-settings button {
		border: 1px solid #41626b;
		border-radius: 30px;
		background: #152f39;
		color: #f6efde;
		gap: 7px;
		padding: 0 12px;
		min-height: 44px;
		font-size: 0.76rem;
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
	.journal-sync {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 5px 12px;
	}
	.journal-retry {
		min-height: 44px;
		border: 0;
		background: transparent;
		color: #f4e3bf;
		text-decoration: underline;
		padding-inline: 8px;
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
	@media (prefers-reduced-motion: no-preference) {
		.activity-pad :global(button:enabled:active) {
			scale: 0.96;
		}
		.stamp-receipt {
			animation: stamp-in 0.34s cubic-bezier(0.15, 0.75, 0.32, 1.3);
		}
		@keyframes stamp-in {
			from {
				opacity: 0;
				transform: translateY(7px);
			}
		}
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
	.stamp-receipt .next-band {
		color: #194b3f;
		background: transparent;
		text-decoration: underline;
		text-underline-offset: 0.2em;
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
		.atlas-settings button {
			padding: 0 9px;
		}
		.station-card {
			grid-template-columns: 28% minmax(0, 1fr);
		}
	}
</style>
