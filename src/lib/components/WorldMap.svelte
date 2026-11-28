<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { asset } from '$app/paths';
	import Icon from '#lib/components/Icon.svelte';
	import { locationKeys, getMessages, type Locale, type LocationKey } from '#lib/i18n/index';

	let {
		locale = 'lv',
		active = '',
		onselect,
		compact = false,
		completed = []
	}: {
		locale?: Locale;
		active?: string;
		onselect?: (key: LocationKey) => void;
		compact?: boolean;
		completed?: readonly LocationKey[];
	} = $props();

	const sites: Record<LocationKey, [number, number]> = {
		observatory: [22, 25],
		school: [80, 26],
		garden: [24, 56],
		tree: [52, 55],
		workshop: [84, 55],
		library: [50, 87]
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
			farther: 'Attālināt',
			overview: 'Parādīt visu karti',
			pan: 'Pavelc karti, lai to izpētītu'
		},
		ru: {
			closer: 'Приблизить',
			farther: 'Отдалить',
			overview: 'Показать всю карту',
			pan: 'Перетаскивай карту, чтобы осмотреться'
		},
		en: {
			closer: 'Zoom in',
			farther: 'Zoom out',
			overview: 'Show the whole map',
			pan: 'Drag the map to explore'
		}
	};
	const zoomLevels = [1, 1.5, 2];
	let m = $derived(getMessages(locale));
	let copy = $derived(controls[locale]);
	let zoomIndex = $state(0);
	let zoom = $derived(zoomLevels[zoomIndex]);
	let viewport = $state<HTMLDivElement>();
	let activeSite = $derived(locationKeys.find((key) => key === active));
	let traveler = $derived(sites[activeSite ?? 'tree']);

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
		const [x, y] = activeSite
			? sites[activeSite]
			: [
					((element.scrollLeft + element.clientWidth / 2) / element.scrollWidth) * 100,
					((element.scrollTop + element.clientHeight / 2) / element.scrollHeight) * 100
				];
		zoomIndex = index;
		await tick();
		centerOn(element, x, y);
	}

	$effect(() => {
		const key = activeSite;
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

	function moveFocus(event: KeyboardEvent, from: LocationKey) {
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
		let nearest: LocationKey | undefined;
		let minimum = Infinity;
		for (const key of locationKeys) {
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

<figure class="atlas" class:compact aria-label={m.worldMap}>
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
			<div class="air" aria-hidden="true">
				{#each fireflies as [x, y], index (x)}
					<i style:left={`${x}%`} style:top={`${y}%`} style:--phase={`${index * -1.37}s`}></i>
				{/each}
			</div>
			{#if onselect}
				<span
					class="traveler"
					class:visible={!!activeSite}
					style:left={`${traveler[0]}%`}
					style:top={`${traveler[1]}%`}
					aria-hidden="true"
				>
					<Icon name="spark" size={16} stroke={2.2} />
				</span>
				{#each locationKeys as key (key)}
					<button
						type="button"
						class="pin"
						class:current={active === key}
						class:above={key === 'library'}
						data-site={key}
						style:left={`${sites[key][0]}%`}
						style:top={`${sites[key][1]}%`}
						aria-label={completed.includes(key) ? `${m[key]} · ${m.completed}` : m[key]}
						aria-pressed={active === key}
						onclick={() => onselect?.(key)}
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
			{/if}
		</div>
	</div>
	{#if onselect}
		<figcaption class="map-bar">
			<span class="readout" role="status">
				<Icon name="compass" size={20} /><span>
					{activeSite ? m[activeSite] : zoomIndex ? copy.pan : m.choosePlace}
				</span>
			</span>
			<div class="magnification">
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
	.traveler {
		position: absolute;
		z-index: 4;
		color: #fff4ba;
		opacity: 0;
		line-height: 0;
		pointer-events: none;
		transform: translate(-34px, -27px);
		filter: drop-shadow(0 0 3px #d38139) drop-shadow(0 1px 2px #6b3f26);
		transition:
			left 0.62s cubic-bezier(0.2, 0.65, 0.2, 1),
			top 0.62s cubic-bezier(0.2, 0.65, 0.2, 1),
			opacity 0.16s ease-out;
	}
	.traveler.visible {
		opacity: 1;
	}
	.traveler :global(svg) {
		fill: #ffdd80;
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
		.traveler,
		.pin-face {
			transition: none;
		}
	}
</style>
