<script lang="ts">
	import { asset } from '$app/paths';
	import { onMount } from 'svelte';
	import { getMessages, type Locale, type LocationKey } from '#lib/i18n/index';
	import { questCopy } from '#lib/i18n/quests';
	import { BEACON_STATIONS, type BeaconStation } from '#lib/learning/beacon-story';
	import { quests, questRoute, type QuestId } from '#lib/learning/quests';
	import Icon from './Icon.svelte';

	type TrailProps = {
		locale: Locale;
		completed: readonly LocationKey[];
	} & (
		| {
				quest?: never;
				lit: boolean;
				onstation: (station: BeaconStation) => void;
				onbeacon: () => void;
		  }
		| {
				quest: QuestId;
				finished: boolean;
				onstation: (station: LocationKey) => void;
				onfinale: () => void;
		  }
	);
	let props: TrailProps = $props();
	let quest = $derived(props.quest ?? 'beacon');
	let completed = $derived(props.completed);
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});

	const heading = $props.id();
	const marks: Record<LocationKey, string> = {
		observatory: 'M3 5l6-2 6 3 6-2v16l-6 2-6-3-6 2z M9 3v6m0 5v5m6-13v4m0 6v6 M6 14l4-4 4 3 4-5',
		workshop:
			'M9.5 3h5l.6 2.7 2 1.2 2.6-.8 2 3.5-2 2v1.2l2 2-2 3.5-2.6-.8-2 1.2-.6 2.7h-5l-.6-2.7-2-1.2-2.6.8-2-3.5 2-2v-1.2l-2-2 2-3.5 2.6.8 2-1.2z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
		tree: 'M8.5 8a3.5 3.5 0 1 1 7 0 M6 8h12l3 12H3z M9 15h6',
		garden: 'M5 4h14l-1 16H6z M5 7h14 M10 16c0-4 1-6 5-7 0 4-1 7-5 7Z M9.5 17l4-5',
		library: 'm3 5 5-2 7 2 6-2v16l-6 2-7-2-5 2z M8 4v3m7 9v4 M6 15l4-5 4 3 4-5 M16 8h2v2',
		school: 'm5 3 6 3v6l-6 3-4-3V6z M4 8h3v3H4z M10 13l9 8 3-3-2-2-2 2-2-2 1-2-5-4'
	};
	let route = $derived(questRoute(quest, completed));
	let restored = $derived(route.ready && ('finished' in props ? props.finished : props.lit));
	let t = $derived(questCopy(props.locale, quest));
	let m = $derived(getMessages(props.locale));

	function visit(station: LocationKey) {
		if (props.quest) props.onstation(station);
		else {
			const beaconStation = BEACON_STATIONS.find((site) => site === station);
			if (beaconStation) props.onstation(beaconStation);
		}
	}
	function enter() {
		if ('onfinale' in props) props.onfinale();
		else props.onbeacon();
	}
</script>

<section
	class="story"
	class:moon={quest === 'moon-garden'}
	data-quest={quest}
	data-story-state={restored
		? quest === 'beacon'
			? 'lit'
			: 'blooming'
		: route.ready
			? 'ready'
			: 'locked'}
	aria-labelledby={heading}
>
	<div class="chamber-art" aria-hidden="true">
		<img src={asset(quests[quest].image)} alt="" loading="lazy" decoding="async" />
		{#if restored}
			{#if quest === 'beacon'}<div class="beam"></div>
			{:else}<div class="pollen"><i></i><i></i><i></i><i></i><i></i></div>
			{/if}
		{/if}
	</div>
	<div class="story-content">
		<div class="briefing">
			<h2 id={heading}>{t.title}</h2>
			<p>{restored ? t.done : route.ready ? t.ready : t.intro}</p>
		</div>
		<ul class="route" aria-label={t.parts}>
			{#each quests[quest].stations as station (station)}
				{@const earned = completed.includes(station)}
				<li
					data-station={station}
					data-collected={earned}
					class:earned
					class:up-next={route.next === station}
				>
					<button type="button" disabled={!mounted} onclick={() => visit(station)}>
						<span class="medallion" aria-hidden="true">
							<svg
								width="22"
								height="22"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="1.7"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d={marks[station]} />
							</svg>
							{#if earned}<span class="tick"><Icon name="check" size={10} stroke={3} /></span>{/if}
						</span>
						<span class="part-name">{t.stations[station].item}</span>
						<span class="sr-only">{m[station]}. {earned ? t.collected : t.missing}</span>
					</button>
				</li>
			{/each}
		</ul>
		<div class="trail-footer">
			{#if route.next}
				{@const next = route.next}
				<button type="button" class="next" disabled={!mounted} onclick={() => visit(next)}>
					{t.stations[next].visit}<Icon name="arrow" size={17} />
				</button>
			{:else}
				<button type="button" class="next" disabled={!mounted} onclick={enter}>
					{restored ? t.replay : t.launch}<Icon name="arrow" size={17} />
				</button>
			{/if}
			<span class="progress" role="status" aria-atomic="true">
				{route.collected.length} / {quests[quest].stations.length}
				{t.parts}
			</span>
		</div>
	</div>
</section>

<style>
	.story {
		position: relative;
		isolation: isolate;
		overflow: hidden;
		color: #fff3d5;
		border: 1px solid #526569;
		border-radius: 21px;
		background: #132936;
		margin-block: clamp(16px, 2.7vw, 32px);
	}
	.chamber-art {
		position: absolute;
		inset: 0;
		overflow: hidden;
		z-index: -1;
		pointer-events: none;
	}
	.chamber-art img {
		position: absolute;
		inset: 0 0 0 auto;
		height: 100%;
		width: 70%;
		object-fit: cover;
		object-position: 65% 48%;
		filter: saturate(0.48) brightness(0.67);
	}
	.story[data-story-state='ready'] .chamber-art img {
		filter: saturate(0.76) brightness(0.84);
	}
	.story[data-story-state='lit'] .chamber-art img,
	.story[data-story-state='blooming'] .chamber-art img {
		filter: saturate(1.1) brightness(1.06);
	}
	.chamber-art::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(
			90deg,
			#112835 0%,
			#112835 29%,
			#112835f0 43%,
			#112835af 58%,
			#11283505 80%
		);
	}
	.story-content {
		position: relative;
		padding: clamp(19px, 3vw, 36px);
		width: min(66%, 700px);
	}
	h2 {
		font-size: clamp(1.8rem, 3.4vw, 3.2rem);
		font-weight: 550;
		line-height: 1.06;
		letter-spacing: -0.043em;
		margin: 0;
		color: #fff1cf;
	}
	.briefing p {
		margin: 8px 0 0;
		max-width: 45ch;
		color: #d4e1dd;
		font-size: 0.94rem;
		line-height: 1.52;
	}
	.route {
		display: flex;
		width: 100%;
		max-width: 480px;
		list-style: none;
		margin: 18px 0 15px;
		padding: 0;
		align-items: stretch;
	}
	.route li {
		position: relative;
		flex: 1;
		min-width: 0;
	}
	.route li + li::before {
		content: '';
		position: absolute;
		top: 17px;
		left: -50%;
		right: 50%;
		height: 1px;
		border-top: 1px dashed #799390;
		z-index: -1;
	}
	.route li.earned + li.earned::before {
		border-top: 2px solid #b6bf84;
	}
	.route button {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		width: 100%;
		min-height: 50px;
		background: none;
		color: #d5dfd8;
		padding: 0 4px;
		border: 0;
		border-radius: 9px;
		font-size: 0.78rem;
		font-weight: 600;
		line-height: 1.25;
	}
	.medallion {
		position: relative;
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		flex: none;
		border-radius: 50%;
		border: 1px solid #698087;
		color: #b5c9c6;
		background: #183642;
		transition:
			transform 0.18s ease-out,
			border-color 0.18s;
	}
	.up-next .medallion {
		color: #ffdb98;
		border-color: #f9cb78;
		box-shadow: 0 0 0 3px #edc17123;
	}
	.earned .medallion {
		background: #d1deb5;
		color: #244439;
		border-color: #d2e2ac;
	}
	.route button:hover .medallion {
		transform: translateY(-2px);
		border-color: #eed5a1;
	}
	.tick {
		position: absolute;
		bottom: -2px;
		right: -4px;
		display: grid;
		place-items: center;
		width: 15px;
		height: 15px;
		background: #405f43;
		color: #fff5d7;
		border: 1px solid #d1deb5;
		border-radius: 50%;
	}
	.trail-footer,
	.next {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.trail-footer {
		flex-wrap: wrap;
	}
	.next {
		justify-content: space-between;
		min-height: 44px;
		padding: 10px 15px;
		border: 1px solid #ffe1a1;
		border-radius: 12px;
		background: #ffda99;
		color: #17333d;
		font-weight: 750;
		font-size: 0.87rem;
	}
	.next:hover {
		background: #ffe7b8;
	}
	.progress {
		color: #d1e1d9;
		font-size: 0.76rem;
		font-weight: 600;
	}
	.beam {
		position: absolute;
		right: 20%;
		top: 16.5%;
		width: 52%;
		height: 22%;
		background: linear-gradient(90deg, transparent, #ffe29c82);
		transform-origin: right center;
		clip-path: polygon(0 0, 100% 47%, 100% 53%, 0 100%);
		transform: rotate(-10deg);
	}
	.moon {
		background: #182d33;
		border-color: #52797b;
	}
	.moon h2 {
		color: #e0f6dd;
	}
	.moon .chamber-art img {
		object-position: 70% 56%;
	}
	.moon .next {
		background: #b9e4cd;
		border-color: #d7f3dc;
		color: #183c36;
	}
	.moon .next:hover {
		background: #d4f0d8;
	}
	.moon .up-next .medallion {
		color: #d0f1d9;
		border-color: #a4e2c0;
		box-shadow: 0 0 0 3px #a4e2c023;
	}
	.moon .earned .medallion {
		color: #1a473d;
		background: #b0dac5;
	}
	.pollen {
		position: absolute;
		inset: 0 0 0 50%;
		pointer-events: none;
	}
	.pollen i {
		position: absolute;
		left: 31%;
		top: 52%;
		width: 4px;
		height: 4px;
		border-radius: 50%;
		background: #edffe9;
		box-shadow: 0 0 7px 2px #a1f5d6ad;
	}
	.pollen i:nth-child(2) {
		left: 48%;
		top: 38%;
		animation-delay: -1.1s;
	}
	.pollen i:nth-child(3) {
		left: 61%;
		top: 56%;
		animation-delay: -2.6s;
	}
	.pollen i:nth-child(4) {
		left: 82%;
		top: 62%;
		animation-delay: -3.4s;
	}
	.pollen i:nth-child(5) {
		left: 68%;
		top: 29%;
		animation-delay: -1.9s;
	}
	@media (prefers-reduced-motion: no-preference) {
		.pollen i {
			animation-name: float-pollen;
			animation-duration: 4.2s;
			animation-iteration-count: infinite;
			animation-timing-function: ease-in-out;
		}
		@keyframes float-pollen {
			0%,
			100% {
				opacity: 0.24;
				transform: translate(0, 1px);
			}
			55% {
				opacity: 1;
				transform: translate(3px, -7px);
			}
		}
		.chamber-art img {
			transition: filter 0.6s ease-out;
		}
		.beam {
			animation: signal 7s ease-in-out infinite alternate;
		}
		@keyframes signal {
			to {
				opacity: 0.4;
				transform: rotate(7deg);
			}
		}
	}
	@media (max-width: 760px) {
		.story-content {
			width: min(75%, 520px);
		}
		.chamber-art img {
			width: 80%;
			object-position: 72% 48%;
		}
		.chamber-art::after {
			background: linear-gradient(90deg, #112835 0%, #112835fa 38%, #112835c9 63%, #11283524 93%);
		}
	}
	@media (max-width: 530px) {
		.beam {
			right: 28%;
			top: 18%;
		}
		.chamber-art {
			height: 150px;
		}
		.chamber-art img {
			width: 100%;
			object-position: 68% 46%;
		}
		.chamber-art::after {
			background: linear-gradient(0deg, #132936 0%, #132936b8 32%, transparent 78%);
		}
		.story-content {
			padding: 96px 16px 18px;
			width: 100%;
		}
		.briefing p {
			margin-top: 6px;
			font-size: 0.85rem;
		}
		.route {
			margin: 15px 0;
		}
		.route button {
			font-size: 0.73rem;
		}
		.progress {
			font-size: 0.72rem;
		}
	}
</style>
