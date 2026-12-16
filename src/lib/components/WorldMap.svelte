<script lang="ts">
	import { onMount, tick, untrack } from 'svelte';
	import { asset } from '$app/paths';
	import { useWorldLight } from '#lib/learning/world-light.svelte';
	import { atlasText } from '#lib/i18n/atlas';
	import { bookLabels } from '#lib/i18n/quests';
	import { nightCrossingText } from '#lib/i18n/night-crossing';
	import { signalText } from '#lib/i18n/signal-workshop';
	import { archiveText } from '#lib/i18n/river-archive';
	import Emblem from './Emblem.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { locationKeys, getMessages, type Locale, type LocationKey } from '#lib/i18n/index';
	import {
		moorings,
		planTrail,
		trailPosition,
		type MapPoint,
		type MapStop
	} from '#lib/learning/map-trails';

	let {
		locale = 'lv',
		active = '',
		onselect,
		compact = false,
		completed = [],
		avatar = 'compass',
		beaconState = 'locked',
		onbeacon,
		greenhouseState = 'locked',
		ongreenhouse,
		ferryState = 'locked',
		onferry,
		signalState = 'locked',
		onsignal,
		archiveState = 'locked',
		onarchive
	}: {
		locale?: Locale;
		active?: string;
		onselect?: (key: LocationKey) => void;
		compact?: boolean;
		completed?: readonly LocationKey[];
		avatar?: string;
		beaconState?: 'locked' | 'ready' | 'lit';
		onbeacon?: () => void;
		greenhouseState?: 'locked' | 'ready' | 'lit';
		ongreenhouse?: () => void;
		ferryState?: 'locked' | 'ready' | 'lit';
		onferry?: () => void;
		signalState?: 'locked' | 'ready' | 'lit';
		onsignal?: () => void;
		archiveState?: 'locked' | 'ready' | 'lit';
		onarchive?: () => void;
	} = $props();

	const sites: Record<MapStop, [number, number]> = {
		observatory: [22, 25],
		school: [82, 24],
		garden: [17, 51],
		tree: [51, 50],
		workshop: [82, 47],
		library: [48, 84],
		beacon: [83, 80],
		greenhouse: [15, 80],
		ferry: [49, 18],
		signal: [91, 64],
		archive: [66, 87]
	};
	const fireflies = [
		[14, 38],
		[29, 65],
		[44, 41],
		[58, 51],
		[68, 70],
		[89, 42]
	];
	const controls = {
		lv: {
			closer: 'Pietuvināt',
			night: 'Nakts karte',
			farther: 'Attālināt',
			overview: 'Parādīt visu karti',
			pan: 'Pavelc karti, lai to izpētītu'
		},
		ru: {
			closer: 'Приблизить',
			night: 'Ночная карта',
			farther: 'Отдалить',
			overview: 'Показать всю карту',
			pan: 'Перетаскивай карту, чтобы осмотреться'
		},
		en: {
			closer: 'Zoom in',
			night: 'Night map',
			farther: 'Zoom out',
			overview: 'Show the whole map',
			pan: 'Drag the map to explore'
		}
	};
	const zoomLevels = [1, 1.5, 2];
	const beaconLabels = {
		lv: {
			name: 'Upes bāka',
			locked: 'Apskatīt uzdevumu',
			ready: 'Iededz bāku',
			lit: 'Bāka ir iedegta'
		},
		ru: {
			name: 'Речной маяк',
			locked: 'Посмотреть задание',
			ready: 'Зажги маяк',
			lit: 'Маяк зажжён'
		},
		en: {
			name: 'River beacon',
			locked: 'See the quest',
			ready: 'Light the beacon',
			lit: 'Beacon lit'
		}
	};
	let greenhouseLabel = $derived({
		name: bookLabels[locale]['moon-garden'],
		locked: atlasText[locale].viewTrail,
		ready: atlasText[locale].enterGreenhouse,
		lit: atlasText[locale].blooming
	});
	let m = $derived(getMessages(locale));
	let copy = $derived(controls[locale]);
	let ferryLabel = $derived({
		name: nightCrossingText[locale].site,
		locked: nightCrossingText[locale].view,
		ready: nightCrossingText[locale].sail,
		lit: nightCrossingText[locale].replay
	});
	let signalLabel = $derived({
		name: signalText[locale].title,
		locked: signalText[locale].view,
		ready: signalText[locale].enter,
		lit: signalText[locale].replay
	});
	let archiveLabel = $derived({
		name: archiveText[locale].title,
		locked: archiveText[locale].view,
		ready: archiveText[locale].enter,
		lit: archiveText[locale].replay
	});
	let finales = $derived(
		(
			[
				{ stop: 'beacon', copy: beaconLabels[locale], state: beaconState, visit: onbeacon },
				{
					stop: 'greenhouse',
					copy: greenhouseLabel,
					state: greenhouseState,
					visit: ongreenhouse
				},
				{ stop: 'ferry', copy: ferryLabel, state: ferryState, visit: onferry },
				{ stop: 'signal', copy: signalLabel, state: signalState, visit: onsignal },
				{ stop: 'archive', copy: archiveLabel, state: archiveState, visit: onarchive }
			] as const
		).filter((landmark) => landmark.visit)
	);
	let activeFinale = $derived(finales.find((landmark) => landmark.stop === active));
	let zoomIndex = $state(0);
	let zoom = $derived(zoomLevels[zoomIndex]);
	let viewport = $state<HTMLDivElement>();
	let activeSite = $derived(locationKeys.find((key) => key === active));
	let destination: MapStop = $derived(activeFinale?.stop ?? activeSite ?? 'tree');
	let destinationFinale = $derived(finales.find((landmark) => landmark.stop === destination));
	let destinationStation = $derived(locationKeys.find((key) => key === destination));
	let hydrated = $state(false);
	const light = useWorldLight();
	let night = $derived(!!onselect && light.night);
	let nightReady = $state(false);
	function changeLight() {
		light.change(!night);
	}
	onMount(() => {
		hydrated = true;
	});
	let walker = $state.raw<MapPoint | null>(null);
	let trail = $state.raw<MapPoint[]>([]);
	let walking = $state(false);
	let position = $derived(walker ?? moorings[destination]);

	$effect(() => {
		const stop = destination;
		if (!onselect) return;
		const from = untrack(() => walker);
		const end = moorings[stop];
		const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
		if (!from || preference.matches || (from[0] === end[0] && from[1] === end[1])) {
			walker = end;
			walking = false;
			return;
		}
		const route = planTrail(from, stop);
		trail = route.points;
		walking = true;
		const duration = Math.min(1250, Math.max(380, route.total * 15));
		const start = performance.now();
		let frame = 0;
		function finish() {
			cancelAnimationFrame(frame);
			walker = end;
			walking = false;
		}
		function move(time: number) {
			const ratio = Math.min(1, (time - start) / duration);
			if (ratio >= 1 || preference.matches) {
				finish();
				return;
			}
			walker = trailPosition(route, ratio * ratio * (3 - 2 * ratio));
			frame = requestAnimationFrame(move);
		}
		frame = requestAnimationFrame(move);
		preference.addEventListener('change', finish);
		return () => {
			cancelAnimationFrame(frame);
			preference.removeEventListener('change', finish);
		};
	});

	function selectSite(site: LocationKey) {
		destination = site;
		onselect?.(site);
	}

	function centerOn(element: HTMLDivElement, x: number, y: number, travel = false) {
		const animate = travel && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		element.scrollTo({
			left: (x / 100) * element.scrollWidth - element.clientWidth / 2,
			top: (y / 100) * element.scrollHeight - element.clientHeight / 2,
			behavior: animate ? 'smooth' : 'instant'
		});
	}

	async function setZoom(index: number) {
		if (!viewport || index === zoomIndex || index < 0 || index >= zoomLevels.length) return;
		const element = viewport;
		const [x, y] =
			activeSite || finales.some((landmark) => landmark.stop === destination)
				? sites[destination]
				: [
						((element.scrollLeft + element.clientWidth / 2) / element.scrollWidth) * 100,
						((element.scrollTop + element.clientHeight / 2) / element.scrollHeight) * 100
					];
		zoomIndex = index;
		await tick();
		centerOn(element, x, y);
	}

	$effect(() => {
		const key = destination;
		const element = viewport;
		if (key && element && untrack(() => zoomIndex > 0)) {
			centerOn(element, ...sites[key], true);
		}
	});

	// Touch uses native scrolling. Mouse users can grab open ground between the landmarks.
	function dragMap(element: HTMLDivElement) {
		let drag: { id: number; x: number; y: number; left: number; top: number } | undefined;
		function start(event: PointerEvent) {
			if (zoomIndex === 0 || event.pointerType !== 'mouse' || event.button !== 0) return;
			if (event.target instanceof Element && event.target.closest('button')) return;
			drag = {
				id: event.pointerId,
				x: event.clientX,
				y: event.clientY,
				left: element.scrollLeft,
				top: element.scrollTop
			};
			element.setPointerCapture(event.pointerId);
			element.classList.add('dragging');
			event.preventDefault();
		}
		function move(event: PointerEvent) {
			if (!drag || drag.id !== event.pointerId) return;
			element.scrollLeft = drag.left + drag.x - event.clientX;
			element.scrollTop = drag.top + drag.y - event.clientY;
		}
		function stop(event: PointerEvent) {
			if (!drag || drag.id !== event.pointerId) return;
			drag = undefined;
			element.classList.remove('dragging');
			if (element.hasPointerCapture(event.pointerId))
				element.releasePointerCapture(event.pointerId);
		}
		const controller = new AbortController();
		const options = { signal: controller.signal };
		element.addEventListener('pointerdown', start, options);
		element.addEventListener('pointermove', move, options);
		element.addEventListener('pointerup', stop, options);
		element.addEventListener('pointercancel', stop, options);
		element.addEventListener('lostpointercapture', stop, options);
		return { destroy: () => controller.abort() };
	}

	function moveFocus(event: KeyboardEvent, from: MapStop) {
		const directions: Record<string, [number, number]> = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1]
		};
		const direction = directions[event.key];
		if (!direction || event.altKey || event.ctrlKey || event.metaKey || !viewport) return;
		event.preventDefault();
		const [x, y] = sites[from];
		let nearest: MapStop | undefined;
		let minimum = Infinity;
		const stops: readonly MapStop[] = [
			...locationKeys,
			...finales.map((landmark) => landmark.stop)
		];
		for (const key of stops) {
			const dx = (sites[key][0] - x) * 1.5;
			const dy = sites[key][1] - y;
			const forward = dx * direction[0] + dy * direction[1];
			const sideways = Math.abs(dx * direction[1] - dy * direction[0]);
			if (forward <= 0 || sideways > forward) continue;
			const distance = forward + sideways * 2.5;
			if (distance < minimum) {
				nearest = key;
				minimum = distance;
			}
		}
		if (nearest) {
			viewport
				.querySelector<HTMLButtonElement>(`[data-site="${nearest}"]`)
				?.focus({ preventScroll: true });
			if (zoomIndex > 0) centerOn(viewport, ...sites[nearest], true);
		}
	}
</script>

<figure class="atlas" class:compact class:night={night && nightReady} aria-label={m.worldMap}>
	<div class="viewport" class:zoomed={zoomIndex > 0} bind:this={viewport} use:dragMap>
		<div class="terrain" style:width={`${zoom * 100}%`}>
			<img
				class="landscape"
				src={asset('world/discovery-atlas.webp')}
				alt={onselect ? '' : m.worldMap}
				width="1536"
				height="1024"
				draggable="false"
			/>
			{#if night || nightReady}
				<img
					class="landscape moonlit"
					src={asset('world/discovery-night.webp')}
					alt=""
					draggable="false"
					onload={() => (nightReady = true)}
					onerror={() => {
						nightReady = false;
						light.change(false);
					}}
				/>
			{/if}
			<div class="air" aria-hidden="true">
				{#each [[45, 7], [69, 32], [32, 69], [72, 66], [67, 92], [90, 90], [28, 94], [39, 16]] as [x, y], i (x)}
					<span
						class="ripple"
						style:left={x + '%'}
						style:top={y + '%'}
						style:animation-delay={i * -0.83 + 's'}
					></span>
				{/each}
				{#if night}
					{#each [[18, 18], [50, 53], [51, 79], [16, 76], [84, 61], [81, 18]] as [x, y], i (x)}
						<span
							class="lantern"
							style:left={x + '%'}
							style:top={y + '%'}
							style:animation-delay={i * -0.47 + 's'}
						></span>
					{/each}
				{:else}
					<span class="flock"><b></b><b></b><b></b></span>
				{/if}
				{#each fireflies as [x, y], index (x)}
					<i style:left={`${x}%`} style:top={`${y}%`} style:--phase={`${index * -1.37}s`}></i>
				{/each}
			</div>
			{#if onselect}
				<svg
					class="travel-trace"
					class:walking
					aria-hidden="true"
					viewBox="0 0 150 100"
					preserveAspectRatio="none"
				>
					<polyline
						points={trail.map(([x, y]) => `${x * 1.5},${y}`).join(' ')}
						vector-effect="non-scaling-stroke"
					/>
				</svg>
				<span
					class="walker-layer"
					style:left={`${position[0]}%`}
					style:top={`${position[1]}%`}
					aria-hidden="true"
				>
					<span class="walker" class:walking>
						<span class="pawn"><Emblem {avatar} size={86} happy={walking} lively /></span>
					</span>
				</span>
				{#each locationKeys as key (key)}
					<button
						type="button"
						class="pin"
						class:current={!!activeSite && destination === key}
						class:above={key === 'library'}
						data-site={key}
						disabled={!hydrated}
						style:left={`${sites[key][0]}%`}
						style:top={`${sites[key][1]}%`}
						aria-label={completed.includes(key) ? `${m[key]} · ${m.completed}` : m[key]}
						aria-pressed={!!activeSite && destination === key}
						onclick={() => selectSite(key)}
						onkeydown={(event) => moveFocus(event, key)}
					>
						<span class="pin-face"><Icon name={key} size={18} stroke={1.8} /></span>
						<span class="pin-name" aria-hidden="true">{m[key]}</span>
						{#if completed.includes(key)}
							<span class="stamp" aria-hidden="true">
								<Icon name="check" size={11} stroke={3} />
							</span>
						{/if}
					</button>
				{/each}
				{#each finales as { stop, copy: label, state, visit } (stop)}
					<button
						type="button"
						class="quest-pin"
						class:beacon={stop === 'beacon'}
						class:greenhouse={stop === 'greenhouse'}
						class:ferry={stop === 'ferry'}
						class:archive={stop === 'archive'}
						class:ready={state === 'ready'}
						class:lit={state === 'lit'}
						data-site={stop}
						disabled={!hydrated}
						data-beacon={stop === 'beacon' ? state : undefined}
						data-greenhouse={stop === 'greenhouse' ? state : undefined}
						data-ferry={stop === 'ferry' ? state : undefined}
						data-signal={stop === 'signal' ? state : undefined}
						data-archive={stop === 'archive' ? state : undefined}
						style:left={`${sites[stop][0]}%`}
						style:top={`${sites[stop][1]}%`}
						aria-label={`${label.name} · ${label[state]}`}
						aria-current={destination === stop ? 'location' : undefined}
						title={label[state]}
						aria-haspopup={state === 'locked' ? undefined : 'dialog'}
						onclick={() => {
							destination = stop;
							visit?.();
						}}
						onkeydown={(event) => moveFocus(event, stop)}
					>
						{#if stop === 'beacon'}
							<span class="beacon-light" aria-hidden="true"></span>
							<svg viewBox="0 0 40 48" class="beacon-tower" aria-hidden="true">
								<ellipse cx="20" cy="44" rx="17" ry="3.2" fill="#182e2d" opacity=".65" />
								<path
									d="m12 41 2-20h12l3 20 3 3H8z"
									fill="#e5c58b"
									stroke="#46392d"
									stroke-width="1.6"
								/>
								<path d="m13 28 13-5 1 6-14 5z" fill="#a85b48" />
								<path d="M10 18h20v4H10z" fill="#496269" stroke="#273d3c" />
								<path d="M13 9h14v10H13z" class="lamp" stroke="#47392a" stroke-width="1.5" />
								<path d="M17 10v8m6-8v8m-11 0h16" fill="none" stroke="#776642" stroke-width="1.5" />
								<path
									d="m9 9 10-7V0h2v2l10 7v2H9z"
									fill="#405359"
									stroke="#b1996c"
									stroke-width="1.1"
								/>
							</svg>
						{:else if stop === 'greenhouse'}
							<span class="moon-glow" aria-hidden="true"></span>
							<svg class="seed-house" viewBox="0 0 64 53" aria-hidden="true">
								<ellipse cx="32" cy="48" rx="29" ry="4" fill="#192f32" opacity=".65" />
								<g stroke-linejoin="round">
									<path
										d="m5 28 16-19 26-4 13 18-26 7z"
										fill="#aadad1"
										stroke="#263d40"
										stroke-width="2.6"
									/>
									<path d="m21 9 26-4 13 18-26 7z" fill="#6799aa" />
									<path
										d="m6 28 15-18 13 20v16L6 43z"
										fill="#417a79"
										stroke="#294649"
										stroke-width="2.4"
									/>
									<path
										class="glass"
										d="m34 30 25-7v18l-25 6z"
										fill="#729f91"
										stroke="#294649"
										stroke-width="2.4"
									/>
									<path d="m8 27 13-15 11 17z" fill="#c4ddd0" />
									<path
										d="m13 43 1-13 12 1v13z"
										fill="#294e50"
										stroke="#dcc49a"
										stroke-width="1.5"
									/>
									<g class="moon-flowers">
										<path
											d="M39 44q2-6 2-10m6 8q-1-5 2-12m3 10 2-8"
											fill="none"
											stroke="#b6e1a1"
											stroke-width="1.6"
										/>
										<path
											d="m37 34 2-3 2 2 2-3 2 3-3 4h-2zm8-4 2-3 2 2 2-3 2 3-3 4h-2zm7 3 1-3 2 1 2-2 1 3-3 3z"
											fill="#ffdb9f"
											stroke="#b47974"
											stroke-width=".7"
										/>
									</g>
									<path
										d="m32 7 14 20v17m-3-38 13 18M5 28l29 3 26-8M6 43l28 4 25-6"
										fill="none"
										stroke="#d6c498"
										stroke-width="2"
									/>
									<path d="m18 7 29-4" stroke="#4c6262" stroke-width="3" stroke-linecap="round" />
								</g>
							</svg>
							<span class="moon-pollen" aria-hidden="true"></span>
						{:else if stop === 'signal' || stop === 'archive'}
							<span class="signal-marker" aria-hidden="true">
								<Icon name={stop === 'signal' ? 'signal' : 'cartography'} size={23} />
							</span>
						{:else}
							<svg class="river-ferry" viewBox="0 0 76 48" aria-hidden="true">
								<g class="wake" fill="none" stroke-linecap="round">
									<path d="M4 40q11 4 23 3m8 1q13 1 25-3" stroke="#a5dad4" stroke-width="1.9" />
									<path d="M13 44q9 2 15 1m9 2 10-1" stroke="#f5da98" stroke-width="1.3" />
								</g>
								<g class="ferry-hull" stroke-linecap="round" stroke-linejoin="round">
									<path
										d="m9 31 14-5 43 1-10 9-34 1z"
										fill="#b99563"
										stroke="#34403b"
										stroke-width="1.8"
									/>
									<path
										d="m20 31 2-12 12-4 20 2 1 13-22 4z"
										class="cabin"
										stroke="#433c30"
										stroke-width="2"
									/>
									<path d="m26 19 1 12m8-14 1 14m10-13 1 12" stroke="#67543a" stroke-width="2.4" />
									<path
										d="m17 19 7-8 20-3 13 8-23 3z"
										fill="#b6674b"
										stroke="#554131"
										stroke-width="1.6"
									/>
									<path d="m24 12 20-3 9 6-23-1z" fill="#df9660" />
									<path d="m57 26 1-19" stroke="#eee1aa" stroke-width="2" />
									<path d="m58 7 11 2-11 4z" fill="#ab5141" stroke="#654334" />
									<circle
										class="bow-lamp"
										cx="60"
										cy="23"
										r="3.2"
										stroke="#63553f"
										stroke-width="1"
									/>
									<path
										d="M7 30q17 7 37 2l26-9q-5 11-19 16-18 4-35-1z"
										fill="#35595c"
										stroke="#263d40"
										stroke-width="2.1"
									/>
									<path d="M8 31q18 8 38 2l23-9" fill="none" stroke="#f0c58b" stroke-width="2.5" />
								</g>
							</svg>
						{/if}
						<span class="quest-status" class:beacon-status={stop === 'beacon'} aria-hidden="true">
							<Icon
								name={state === 'lit' ? 'check' : state === 'ready' ? 'spark' : 'lock'}
								size={10}
								stroke={2.6}
							/>
						</span>
						<span class="pin-name" aria-hidden="true">{label.name}</span>
					</button>
				{/each}
			{/if}
		</div>
	</div>
	{#if onselect}
		<figcaption class="map-bar">
			<span class="readout" role="status">
				<Icon name="compass" size={20} /><span>
					{destinationFinale?.copy.name ??
						(activeSite && destinationStation
							? m[destinationStation]
							: zoomIndex
								? copy.pan
								: m.choosePlace)}
				</span>
			</span>
			<div class="magnification">
				<button
					type="button"
					class="light"
					aria-label={copy.night}
					aria-pressed={night}
					title={copy.night}
					onclick={changeLight}
					disabled={!hydrated}
				>
					<Icon name={night ? 'sun' : 'moon'} size={21} />
				</button>
				<button
					type="button"
					aria-label={copy.farther}
					title={copy.farther}
					disabled={zoomIndex === 0}
					onclick={() => setZoom(zoomIndex - 1)}
				>
					−
				</button>
				<button
					type="button"
					class="scale"
					aria-label={copy.overview}
					title={copy.overview}
					onclick={() => setZoom(0)}
				>
					{zoom * 100}%
				</button>
				<button
					type="button"
					aria-label={copy.closer}
					title={copy.closer}
					disabled={zoomIndex === zoomLevels.length - 1}
					onclick={() => setZoom(zoomIndex + 1)}
				>
					+
				</button>
			</div>
		</figcaption>
	{/if}
</figure>

<style>
	.atlas {
		--parchment: #ffedc4;
		--midnight: #14292e;
		position: relative;
		isolation: isolate;
		container-type: inline-size;
		margin: 0;
		width: 100%;
		min-width: 0;
		align-self: start;
		overflow: hidden;
		border: 1px solid #9ab7a34a;
		border-radius: 22px;
		background: var(--midnight);
		color: var(--parchment);
	}
	.viewport {
		width: 100%;
		aspect-ratio: 3 / 2;
		overflow: hidden;
		position: relative;
		scrollbar-width: none;
		overscroll-behavior-x: contain;
	}
	.viewport::-webkit-scrollbar {
		display: none;
	}
	.zoomed {
		overflow: auto;
		cursor: grab;
	}
	.zoomed:global(.dragging) {
		cursor: grabbing;
		user-select: none;
	}
	.terrain {
		position: relative;
		overflow: clip;
		aspect-ratio: 3 / 2;
		background: radial-gradient(ellipse at 54% 54%, #446e57, #214548 46%, #202f43);
	}
	.landscape,
	.air {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.landscape {
		display: block;
		object-fit: fill;
		user-select: none;
	}
	.air i {
		position: absolute;
		width: 3px;
		height: 3px;
		border-radius: 50%;
		background: #ffe09c;
		box-shadow: 0 0 6px 2px #ffdf7caa;
		animation: drift 5.6s ease-in-out infinite alternate;
		animation-delay: var(--phase);
	}
	.moonlit {
		opacity: 0;
	}
	.night .moonlit {
		opacity: 1;
	}
	.night .air i {
		background: #fffdb6;
		box-shadow: 0 0 7px 3px #ffd03d;
	}
	.magnification button.light {
		color: #ffd373;
		background: #ffffff16;
		border-radius: 50%;
		margin-right: 4px;
	}
	.night .magnification button.light {
		background: #ffc958;
		color: #15264c;
	}
	@media (prefers-reduced-motion: no-preference) {
		.moonlit {
			transition: opacity 0.85s ease;
		}
		.ripple,
		.lantern {
			position: absolute;
			translate: -50% -50%;
			width: 5%;
		}
		.ripple {
			aspect-ratio: 4;
			border-bottom: 2px solid #fffbd9;
			border-radius: 50%;
			animation: surface 3.5s ease-out infinite;
		}
		.lantern {
			aspect-ratio: 1;
			background: radial-gradient(#ffe785a1, transparent 71%);
			animation: glow 2.6s ease infinite alternate;
		}
		@keyframes surface {
			0% {
				scale: 0.1;
				opacity: 0;
			}
			25% {
				opacity: 1;
			}
			90%,
			100% {
				scale: 1.75;
				opacity: 0;
			}
		}
		@keyframes glow {
			from {
				opacity: 0.3;
			}
			to {
				opacity: 0.95;
				scale: 1.6;
			}
		}
		.flock {
			position: absolute;
			top: 44%;
			left: -12%;
			width: 10%;
			height: 8%;
			animation: glide 24s linear infinite;
		}
		.flock b {
			position: absolute;
			width: 27%;
			aspect-ratio: 2;
			filter: drop-shadow(0 1px 1px #022039aa);
			animation: fly 0.76s ease-in-out infinite alternate;
		}
		.flock b:nth-child(2) {
			left: 37%;
			top: 40%;
			animation-delay: -0.4s;
		}
		.flock b:nth-child(3) {
			left: 10%;
			top: 77%;
			animation-delay: -0.72s;
		}
		.flock b::before,
		.flock b::after {
			position: absolute;
			content: '';
			width: 57%;
			height: 100%;
			border-radius: 50%;
			border-top: 2px solid #fffae7;
			rotate: 26deg;
		}
		.flock b::after {
			right: 0;
			rotate: -26deg;
		}
		@keyframes glide {
			0% {
				transform: translate(0, 0);
			}
			22% {
				transform: translate(540%, -290%);
			}
			48%,
			100% {
				transform: translate(1170%, -480%);
			}
		}
		@keyframes fly {
			from {
				transform: scaleY(0.28);
			}
			to {
				transform: scaleY(1.05) translateY(-30%);
			}
		}
	}
	@keyframes drift {
		0% {
			opacity: 0.06;
			transform: translate(-5px, 3px);
		}
		54% {
			opacity: 0.95;
		}
		100% {
			opacity: 0.26;
			transform: translate(10px, -9px);
		}
	}
	.pin {
		--accent: #ffedc4;
		position: absolute;
		z-index: 2;
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: transparent;
		color: var(--accent);
		transform: translate(-50%, -50%);
	}
	.pin-face {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: 11px;
		border: 1.5px solid #ffefca;
		background: #192e36;
		box-shadow:
			0 2px 0 #182628,
			0 3px 9px #1214269c;
		transition:
			transform 0.18s ease-out,
			background 0.18s ease-out;
	}
	.pin-name {
		position: absolute;
		top: calc(50% + 20px);
		left: 50%;
		transform: translateX(-50%);
		display: block;
		width: max-content;
		max-width: 142px;
		border: 1px solid #f7e9bb80;
		border-radius: 7px;
		padding: 4px 8px;
		color: #fff1cc;
		background: #182b32ed;
		box-shadow: 0 2px 6px #18242655;
		font: 700 0.68rem/1.2 var(--font-body);
		text-align: center;
	}
	.above .pin-name {
		top: auto;
		bottom: calc(50% + 20px);
	}
	.pin:hover,
	.pin:focus-visible,
	.pin.current {
		z-index: 3;
	}
	.pin:hover .pin-face,
	.pin:focus-visible .pin-face,
	.current .pin-face {
		background: #ffe19a;
		color: #252c32;
		transform: translateY(-2px);
	}
	.current .pin-face {
		box-shadow:
			0 0 0 4px #17262dbd,
			0 0 0 5px #f3cd7f,
			0 0 18px #ffe29a77;
	}
	.current .pin-name {
		background: #fff0c8;
		color: #253431;
		border-color: #495348;
	}
	.pin:focus-visible {
		outline: 3px solid white;
		outline-offset: 2px;
	}
	.stamp {
		position: absolute;
		right: 0;
		top: 1px;
		display: grid;
		place-items: center;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		color: #103c35;
		background: #a4f1b6;
		border: 1px solid #214739;
	}
	.travel-trace {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.travel-trace {
		z-index: 1;
		fill: none;
		stroke: #fff1ab;
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1 7;
		filter: drop-shadow(0 1px 1px #453d20);
		opacity: 0;
		transition: opacity 0.38s ease-out;
	}
	.travel-trace.walking {
		opacity: 1;
		transition-duration: 0.12s;
	}
	.walker-layer {
		position: absolute;
		width: 0;
		height: 0;
		z-index: 3;
		pointer-events: none;
	}
	.walker {
		position: absolute;
		width: clamp(37px, 8cqw, 82px);
		display: block;
		left: 0;
		top: 0;
		transform: translate(-50%, -88%);
		filter: drop-shadow(0 2px 2px #001e2480) drop-shadow(0 0 2px #fff3c9);
	}
	.pawn {
		display: block;
		width: 100%;
	}
	.walker:not(.walking) .pawn {
		animation: land 0.45s cubic-bezier(0.15, 0.83, 0.44, 1.3);
	}
	@keyframes land {
		from {
			transform: translateY(-22%);
		}
		60% {
			transform: translateY(3%);
		}
	}
	.walker.walking .pawn {
		animation: footsteps 0.23s ease-in-out infinite alternate;
		transform-origin: 50% 95%;
	}
	@keyframes footsteps {
		from {
			transform: rotate(-4deg);
		}
		to {
			transform: translateY(-12%) rotate(5deg);
		}
	}
	.quest-pin {
		position: absolute;
		z-index: 2;
		transform: translate(-50%, -50%);
		width: 48px;
		height: 48px;
		padding: 0;
		border: 0;
		border-radius: 13px;
		background: transparent;
		display: grid;
		place-items: center;
		color: #fff2c7;
	}
	.quest-pin:focus-visible {
		outline: 3px solid white;
		outline-offset: 1px;
		z-index: 4;
	}
	.signal-marker {
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border: 1px solid #e8c996;
		border-radius: 10px;
		background: var(--play-ink);
		color: var(--play-cream);
	}
	.ready .signal-marker {
		background: var(--play-cream);
		color: var(--play-ink);
	}
	.lit .signal-marker {
		background: var(--play-sunflower);
		color: var(--play-ink);
	}
	.river-ferry {
		width: clamp(42px, 6.8cqw, 66px);
		overflow: visible;
		position: absolute;
		filter: drop-shadow(0 1px 1px #21373b) drop-shadow(0 0 1px #f8e4ab);
	}
	.ferry .cabin {
		fill: #8bb4ad;
	}
	.ferry .bow-lamp {
		fill: #adbdb0;
	}
	.ferry.ready .bow-lamp,
	.ferry.lit .bow-lamp {
		fill: #fff1a4;
		filter: drop-shadow(0 0 3px #ffcb5e);
	}
	.ferry.lit .cabin {
		fill: #ffe5a0;
	}
	.ferry .wake {
		opacity: 0.26;
	}
	.ferry.lit .wake {
		opacity: 0.95;
	}
	.ferry.lit .pin-name {
		border-color: #afd7cf;
	}
	.beacon-tower {
		position: relative;
		width: 36px;
		height: 44px;
		filter: drop-shadow(0 1px 2px #0e292a) drop-shadow(0 0 1px #fff1b7);
		transition: transform 0.15s ease-out;
	}
	.beacon .lamp {
		fill: #96abaa;
	}
	.beacon.ready .lamp,
	.beacon.lit .lamp {
		fill: #fff0a0;
	}
	.beacon:hover .beacon-tower,
	.beacon:focus-visible .beacon-tower {
		transform: translateY(-2px);
	}
	.quest-status {
		position: absolute;
		right: 1px;
		bottom: 3px;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		color: #d9e4db;
		background: #223b40;
		border: 1px solid #e4d8af;
	}
	.quest-pin.ready .quest-status {
		color: #483219;
		background: #ffdd91;
	}
	.quest-pin.lit .quest-status {
		color: #103c35;
		background: #a4f1b6;
	}
	.seed-house {
		position: relative;
		width: 56px;
		height: 47px;
		filter: drop-shadow(0 1px 1px #1d393c) drop-shadow(0 0 1px #fff0c7);
		transition: transform 180ms ease-out;
	}
	.greenhouse:hover .seed-house,
	.greenhouse:focus-visible .seed-house {
		transform: translateY(-2px);
	}
	.greenhouse.ready .glass {
		fill: #a7bea1;
	}
	.greenhouse.lit .glass {
		fill: #819b95;
	}
	.moon-flowers {
		opacity: 0;
	}
	.greenhouse.lit .moon-flowers {
		opacity: 1;
	}
	.moon-glow,
	.moon-pollen {
		position: absolute;
		pointer-events: none;
		opacity: 0;
	}
	.moon-glow {
		inset: -14px -20px;
		background: radial-gradient(ellipse at center, #ffe79dba, #e8a5b757 45%, transparent 70%);
	}
	.greenhouse.ready .moon-glow,
	.greenhouse.lit .moon-glow {
		opacity: 1;
	}
	.moon-pollen {
		left: 10%;
		top: 0;
		width: 3px;
		height: 3px;
		border-radius: 50%;
		color: #fff5b9;
		background: currentColor;
		box-shadow:
			11px -3px 0 currentColor,
			41px 12px 0 #ffe7af,
			36px -5px 0 #d6eeef;
	}
	.greenhouse.lit .moon-pollen {
		opacity: 0.9;
	}
	@media (prefers-reduced-motion: no-preference) {
		.ferry.lit .ferry-hull {
			transform-origin: 50% 75%;
			animation: ferry-rock 4s ease-in-out infinite alternate;
		}
		.ferry.lit .wake {
			animation: ferry-wake 4s ease-out infinite;
		}
		.greenhouse.ready .moon-glow {
			animation: beckon 2.6s ease-in-out infinite alternate;
		}
		.greenhouse.lit .moon-pollen {
			animation: pollen-drift 3.2s ease-in-out infinite;
		}
	}
	@keyframes ferry-rock {
		from {
			transform: rotate(-1.5deg);
		}
		to {
			transform: translateY(-1px) rotate(1deg);
		}
	}
	@keyframes ferry-wake {
		from {
			transform: translate(0, -1px);
			opacity: 0.9;
		}
		to {
			transform: translate(-4px, 1px);
			opacity: 0.25;
		}
	}
	@keyframes pollen-drift {
		0% {
			transform: translateY(6px);
			opacity: 0;
		}
		25%,
		65% {
			opacity: 0.9;
		}
		100% {
			transform: translate(4px, -6px);
			opacity: 0;
		}
	}
	.beacon-light {
		position: absolute;
		left: 50%;
		top: 34%;
		width: 80px;
		height: 45px;
		transform: translate(-50%, -50%);
		pointer-events: none;
		opacity: 0;
		border-radius: 50%;
		background: radial-gradient(ellipse, #ffcd64b3, transparent 69%);
	}
	.beacon.ready .beacon-light {
		animation: beckon 2.2s ease-in-out infinite alternate;
	}
	.beacon.lit .beacon-light {
		opacity: 1;
		width: 100px;
	}
	.beacon.lit .beacon-light::before {
		content: '';
		position: absolute;
		left: 50%;
		top: 0;
		width: 90px;
		height: 44px;
		clip-path: polygon(0 50%, 100% 5%, 100% 92%);
		background: linear-gradient(90deg, #ffe7a9b8, transparent);
		transform-origin: left center;
		animation: lantern-sweep 4.5s ease-in-out infinite alternate;
	}
	@keyframes beckon {
		from {
			opacity: 0.3;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes lantern-sweep {
		from {
			transform: rotate(-13deg);
		}
		to {
			transform: rotate(16deg);
		}
	}
	.quest-pin .pin-name {
		top: 100%;
	}
	.quest-pin.archive .pin-name {
		top: auto;
		bottom: calc(100% - 3px);
	}
	.beacon.lit .pin-name {
		color: #fff0c3;
		border-color: #d1b263;
	}
	@container (max-width: 550px) {
		.seed-house {
			width: 40px;
			height: 34px;
		}
		.beacon-tower {
			width: 27px;
			height: 34px;
		}
		.quest-status {
			right: 4px;
			bottom: 5px;
		}
		.quest-pin:focus-visible .pin-name {
			display: block;
			top: auto;
			bottom: calc(100% - 3px);
		}
		.ferry:focus-visible .pin-name {
			top: calc(100% - 3px);
			bottom: auto;
		}
	}
	@container (max-width: 390px) {
		.map-bar {
			flex-direction: column;
			padding: 7px;
			gap: 3px;
		}
	}
	.map-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 6px 10px 6px 15px;
		background: var(--midnight);
	}
	.readout {
		display: flex;
		min-width: 0;
		gap: 8px;
		align-items: center;
		color: #eee6d2;
		font: 650 0.73rem/1.3 var(--font-body);
	}
	.readout :global(svg) {
		flex: none;
		color: #e9c17c;
	}
	.magnification {
		display: inline-flex;
		align-items: center;
		flex: none;
	}
	.magnification button {
		display: grid;
		place-items: center;
		padding: 0;
		width: 40px;
		height: 40px;
		border: 0;
		border-radius: 10px;
		background: transparent;
		color: var(--parchment);
		font: 650 1.2rem/1 var(--font-body);
	}
	.magnification .scale {
		font-size: 0.65rem;
		font-variant-numeric: tabular-nums;
	}
	.magnification button:disabled {
		opacity: 0.4;
	}
	.magnification button:enabled:hover {
		background: #385052;
	}
	.magnification button:focus-visible {
		outline: 2px solid #ffdc91;
		outline-offset: -2px;
	}
	.compact {
		border: 0;
	}
	@container (max-width: 550px) {
		.pin-name {
			display: none;
		}
		.zoomed .pin-name,
		.pin:focus-visible .pin-name {
			display: block;
		}
		.map-bar {
			padding: 4px 6px 4px 10px;
			gap: 4px;
		}
		.readout {
			font-size: 0.69rem;
		}
		.magnification button {
			width: 44px;
			height: 44px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.air i {
			animation: none;
			opacity: 0.45;
		}
		.travel-trace,
		.seed-house,
		.beacon-tower,
		.pin-face {
			transition: none;
		}
		.walker.walking .pawn,
		.beacon.ready .beacon-light,
		.beacon.lit .beacon-light::before {
			animation: none;
		}
		.beacon.ready .beacon-light {
			opacity: 0.75;
		}
	}
</style>
