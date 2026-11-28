<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import Icon from '#lib/components/Icon.svelte';
	import { getMessages, type LocationKey } from '#lib/i18n/index';
	import { landing } from '#lib/i18n/landing';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let m = $derived(getMessages(data.locale));
	let copy = $derived(landing[data.locale]);

	const places = [
		'observatory',
		'garden',
		'workshop',
		'library',
		'school',
		'tree'
	] as const satisfies readonly LocationKey[];
	const lights = [
		[53, 28],
		[62, 60],
		[74, 38],
		[93, 52],
		[81, 70],
		[46, 76],
		[33, 84]
	];

	let featuredIndex = $state(0);
	let bearing = $state(28);
	let featured = $derived(places[featuredIndex]);

	function spinCompass() {
		const steps = 1 + Math.floor(Math.random() * (places.length - 1));
		featuredIndex = (featuredIndex + steps) % places.length;
		bearing += 360 + (steps * 360) / places.length;
	}

	function parallax(node: HTMLElement) {
		const pointerMotion = window.matchMedia(
			'(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
		);
		let frame = 0;

		function reset() {
			cancelAnimationFrame(frame);
			node.style.removeProperty('--shift-x');
			node.style.removeProperty('--shift-y');
		}

		function follow(event: PointerEvent) {
			if (!pointerMotion.matches) return;
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				const box = node.getBoundingClientRect();
				node.style.setProperty(
					'--shift-x',
					(((event.clientX - box.left) / box.width - 0.5) * 12).toFixed(1) + 'px'
				);
				node.style.setProperty(
					'--shift-y',
					(((event.clientY - box.top) / box.height - 0.5) * 8).toFixed(1) + 'px'
				);
			});
		}

		node.addEventListener('pointermove', follow, { passive: true });
		node.addEventListener('pointerleave', reset);
		pointerMotion.addEventListener('change', reset);
		return {
			destroy() {
				node.removeEventListener('pointermove', follow);
				node.removeEventListener('pointerleave', reset);
				pointerMotion.removeEventListener('change', reset);
				cancelAnimationFrame(frame);
			}
		};
	}
</script>

<svelte:head>
	<title>Laimīgie bērni — {copy.eyebrow}</title>
	<meta name="description" content={copy.intro} />
</svelte:head>

<section class="nightfall" use:parallax aria-labelledby="adventure-title">
	<div class="scene" aria-hidden="true">
		<img
			class="panorama"
			src={asset('world/discovery-hero.webp')}
			width="1672"
			height="941"
			alt=""
			fetchpriority="high"
		/>
		<div class="shade"></div>
		<div class="lights">
			{#each lights as [x, y], index (x)}
				<i style="--x: {x}%; --y: {y}%; --delay: {-index * 1.3}s"></i>
			{/each}
		</div>
	</div>
	<div class="container stage">
		<div class="overture">
			<div class="kicker"><span aria-hidden="true"></span>{copy.eyebrow}</div>
			<h1 id="adventure-title">{copy.headline[0]} <em>{copy.headline[1]}</em></h1>
			<p>{copy.intro}</p>
			<div class="start-actions">
				<a class="start" href={resolve('/atlas')}>
					<Icon name="compass" size={21} />{copy.explore}<Icon name="arrow" size={17} />
				</a>
				<a class="family-link" href={resolve(data.user ? '/family' : '/auth/signup')}>
					{data.user ? m.family : m.signUp}<Icon name="arrow" size={16} />
				</a>
			</div>
		</div>
		<aside class="wayfinder" aria-label={copy.nextStop}>
			<button type="button" class="compass-control" onclick={spinCompass}>
				<span class="dial" aria-hidden="true">
					<span class="dial-face">
						<span class="needle" style="--bearing: {bearing}deg"></span>
					</span>
				</span>
				<span class="spin">{copy.spin}</span>
			</button>
			<div class="wayfinder-copy">
				<small>{copy.nextStop}</small>
				<a href={resolve(`/atlas?place=${featured}`)} aria-live="polite">
					{m[featured]}<Icon name="arrow" size={15} />
				</a>
			</div>
		</aside>
	</div>
</section>

<section class="dispatch container" aria-labelledby="beacon-title">
	<a
		class="beacon-story"
		href={resolve('/atlas?trail=beacon#river-beacon')}
		aria-labelledby="beacon-title beacon-link-label"
		aria-describedby="beacon-premise"
	>
		<div class="beacon-illustration">
			<img
				src={asset('world/beacon-chamber.webp')}
				width="1080"
				height="720"
				alt=""
				loading="lazy"
				decoding="async"
			/>
		</div>
		<div class="beacon-letter">
			<h2 id="beacon-title">{copy.beacon.title}</h2>
			<p id="beacon-premise">{copy.beacon.premise}</p>
			<span class="beacon-link" id="beacon-link-label">
				{copy.beacon.enter}<Icon name="arrow" size={17} />
			</span>
		</div>
	</a>
</section>

<section class="guide container" id="world" aria-labelledby="guide-title">
	<div class="guide-heading">
		<div>
			<div class="section-tag"><Icon name="compass" size={17} />{copy.destinations}</div>
			<h2 id="guide-title">{copy.pick}</h2>
		</div>
		<span class="guide-age"><Icon name="family" size={16} />{m.ages}</span>
	</div>
	<div class="locations">
		{#each places as place (place)}
			<a class="location" href={resolve(`/atlas?place=${place}`)}>
				<div class="picture">
					<img
						src={asset(`world/places/${place}.webp`)}
						alt=""
						width="480"
						height="300"
						loading="lazy"
						decoding="async"
					/>
					<span class="seal"><Icon name={place} size={21} stroke={1.65} /></span>
				</div>
				<div class="entry">
					<h3>{m[place]}</h3>
					<p>{copy.tasks[place]}</p>
					<span class="open"><Icon name="arrow" size={17} /></span>
				</div>
			</a>
		{/each}
	</div>
</section>

<section class="family-band" aria-labelledby="family-title">
	<div class="family-inner container">
		<div class="family-emblem" aria-hidden="true">
			<Icon name="family" size={40} stroke={1.2} />
		</div>
		<div class="family-story">
			<div class="section-tag">{copy.families}</div>
			<h2 id="family-title">{copy.familyTitle}</h2>
			<p>{copy.familyBody}</p>
		</div>
		<a class="family-entry" href={resolve(data.user ? '/family' : '/auth/signup')}>
			{data.user ? m.family : m.signUp}<Icon name="arrow" size={17} />
		</a>
	</div>
</section>

<style>
	.nightfall {
		isolation: isolate;
		position: relative;
		overflow: hidden;
		color: #fbf7e8;
		background: #14293a;
	}
	.scene,
	.panorama,
	.shade,
	.lights {
		position: absolute;
		inset: 0;
	}
	.scene {
		z-index: -1;
		overflow: hidden;
	}
	.panorama {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 64% 53%;
		transform: translate(var(--shift-x, 0px), var(--shift-y, 0px)) scale(1.022);
		transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.3, 1);
	}
	.shade {
		background:
			linear-gradient(90deg, #0d1828f2 0%, #122438ce 26%, #14263a70 48%, transparent 72%),
			linear-gradient(0deg, #0d1f2b94, transparent 26%);
	}
	.stage {
		position: relative;
		min-height: clamp(535px, 42vw, 685px);
		display: flex;
		align-items: center;
		padding-block: clamp(66px, 7.5vw, 114px);
	}
	.overture {
		max-width: min(560px, 56%);
	}
	.kicker,
	.section-tag,
	.wayfinder small,
	.guide-age {
		display: flex;
		align-items: center;
		gap: 10px;
		font: 700 0.68rem/1.5 var(--font-body);
		text-transform: uppercase;
		letter-spacing: 0.135em;
	}
	.kicker {
		color: #f4d398;
	}
	.kicker > span {
		width: 25px;
		height: 1px;
		background: currentColor;
		position: relative;
	}
	.kicker > span::after {
		content: '';
		position: absolute;
		width: 6px;
		height: 6px;
		background: currentColor;
		right: 0;
		top: -2.5px;
		transform: rotate(45deg);
	}
	.overture h1 {
		font-family: var(--font-display);
		font-size: clamp(4.4rem, 6.8vw, 7.3rem);
		font-weight: 400;
		letter-spacing: -0.061em;
		line-height: 0.95;
		text-wrap: balance;
		margin: 23px 0 19px;
	}
	.overture h1 em {
		display: block;
		color: #ffd998;
		font-weight: 400;
	}
	.overture > p {
		color: #edf0e9;
		font-size: clamp(0.95rem, 1.12vw, 1.08rem);
		max-width: 420px;
		line-height: 1.65;
		text-wrap: pretty;
		text-shadow: 0 1px 8px #0d1828;
	}
	.start-actions {
		display: flex;
		align-items: center;
		gap: 16px 23px;
		flex-wrap: wrap;
		margin-top: 28px;
	}
	.start,
	.family-entry,
	.family-link {
		min-height: 46px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		font-size: 0.85rem;
		font-weight: 700;
	}
	.start,
	.family-entry {
		border-radius: 30px;
		padding: 0 21px;
		transition:
			transform 0.18s,
			background 0.18s,
			box-shadow 0.18s;
	}
	.start {
		background: #ffdb94;
		color: #302a24;
		box-shadow: 0 4px 22px #10213260;
	}
	.start:hover {
		background: #ffe6b6;
		box-shadow: 0 4px 26px #f6b55640;
		transform: translateY(-2px);
	}
	.family-link {
		color: #fff9e9;
		text-shadow: 0 1px 4px #0d1828;
	}
	.family-link:hover {
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.wayfinder {
		display: flex;
		align-items: center;
		gap: 13px;
		position: absolute;
		right: 0;
		bottom: 29px;
		padding: 12px 17px 12px 13px;
		border-radius: 14px;
		border: 1px solid #c4cdb84f;
		background: #112635e8;
		color: #fff4d3;
		max-width: 280px;
		box-shadow: 0 6px 22px #13232b4f;
	}
	.wayfinder-copy {
		min-width: 0;
		padding-left: 12px;
		border-left: 1px solid #d6dfca4f;
	}
	.compass-control {
		display: grid;
		justify-items: center;
		gap: 3px;
		min-width: 50px;
		padding: 0;
		border: 0;
		background: transparent;
	}
	.wayfinder small {
		font-size: 0.57rem;
		color: #c8d3c9;
		letter-spacing: 0.11em;
	}
	.wayfinder a {
		display: flex;
		align-items: center;
		gap: 9px;
		font: 400 1.28rem/1.22 var(--font-display);
		min-height: 40px;
	}
	.wayfinder a:hover {
		color: #ffdb94;
	}
	.spin {
		display: block;
		padding: 2px 0;
		border: none;
		background: transparent;
		color: #ffd998;
		font: 600 0.68rem/1.25 var(--font-body);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.dial {
		display: grid;
		flex: none;
		place-items: center;
		width: 50px;
		height: 50px;
		border: 1px solid #d6c69a;
		border-radius: 50%;
		background: #203d44;
		box-shadow: inset 0 0 0 3px #27454a;
	}
	.compass-control:hover .dial {
		background: #31515a;
	}
	.dial-face {
		display: grid;
		place-items: center;
		width: 33px;
		height: 33px;
		border-radius: 50%;
		border: 2px dotted #bdbda5;
	}
	.needle {
		width: 9px;
		height: 26px;
		display: block;
		background: linear-gradient(#ffcd7b 0 50%, #abcfc8 50%);
		clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
		transform: rotate(var(--bearing));
		transition: transform 0.78s cubic-bezier(0.2, 0.8, 0.22, 1);
	}
	.lights {
		pointer-events: none;
	}
	.lights i {
		position: absolute;
		left: var(--x);
		top: var(--y);
		width: 4px;
		height: 4px;
		border-radius: 50%;
		background: #fff1ae;
		box-shadow: 0 0 8px 2px #ffd2629c;
		opacity: 0.75;
		animation: drift 6s ease-in-out var(--delay) infinite alternate;
	}
	@keyframes drift {
		from {
			opacity: 0.08;
			transform: translate(-6px, 7px) scale(0.6);
		}
		55% {
			opacity: 0.83;
		}
		to {
			opacity: 0.42;
			transform: translate(9px, -14px);
		}
	}
	.dispatch {
		padding-top: clamp(32px, 4vw, 60px);
	}
	.beacon-story {
		display: grid;
		grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
		overflow: hidden;
		border: 1px solid #d5c9a9;
		border-radius: 18px;
		background: #f1ead5;
		color: #213c35;
	}
	.beacon-illustration {
		position: relative;
		overflow: hidden;
		min-height: 175px;
		background: #19333c;
	}
	.beacon-illustration img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 65% 35%;
	}
	.beacon-letter {
		display: grid;
		align-content: center;
		justify-items: start;
		padding: clamp(22px, 3vw, 42px);
	}
	.beacon-letter h2 {
		font-size: clamp(1.8rem, 3.5vw, 3.4rem);
		line-height: 1.07;
		text-wrap: balance;
	}
	.beacon-letter p {
		color: #465b4c;
		max-width: 51ch;
		font-size: 0.94rem;
		line-height: 1.55;
		margin-block: 11px 15px;
	}
	.beacon-link {
		display: inline-flex;
		gap: 10px;
		align-items: center;
		border-bottom: 1px solid #9a986d;
		padding-bottom: 3px;
		font-size: 0.84rem;
		font-weight: 700;
	}
	.beacon-story:focus-visible {
		outline: 3px solid #7e571c;
		outline-offset: 4px;
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.beacon-illustration img,
		.beacon-link :global(svg) {
			transition: transform 0.4s ease;
		}
		.beacon-story:hover .beacon-illustration img {
			transform: scale(1.035);
		}
		.beacon-story:hover .beacon-link :global(svg) {
			transform: translateX(3px);
		}
	}
	@media (max-width: 640px) {
		.beacon-story {
			grid-template-columns: 1fr;
		}
		.beacon-illustration {
			min-height: 0;
			aspect-ratio: 2.65;
		}
		.beacon-letter {
			padding: 19px 20px 22px;
		}
	}
	.guide {
		padding-block: clamp(48px, 6.5vw, 90px);
	}
	.guide-heading {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 18px;
		margin-bottom: 25px;
	}
	.section-tag {
		color: #496252;
		gap: 8px;
	}
	.guide h2,
	.family-story h2 {
		color: #203b35;
		margin-top: 10px;
		text-wrap: balance;
	}
	.guide-age {
		font-size: 0.65rem;
		color: #4d6355;
		padding-bottom: 4px;
	}
	.locations {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(14px, 2vw, 25px);
	}
	.location {
		border-radius: 16px;
		overflow: hidden;
		background: #fffdf7;
		border: 1px solid #d8d9c8;
		box-shadow: 0 3px 9px #273e3308;
		transition:
			transform 0.23s ease-out,
			box-shadow 0.23s ease-out,
			border-color 0.23s;
		min-width: 0;
	}
	.picture {
		position: relative;
		aspect-ratio: 2.16;
		overflow: hidden;
		background: #27454a;
	}
	.picture img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.55s cubic-bezier(0.2, 0.7, 0.24, 1);
		display: block;
	}
	.picture::after {
		content: '';
		position: absolute;
		inset: 55% 0 0;
		background: linear-gradient(0deg, #152d347d, transparent);
	}
	.seal {
		position: absolute;
		z-index: 1;
		left: 13px;
		bottom: 12px;
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border: 1px solid #fff5d394;
		border-radius: 50%;
		color: #fff1ce;
		background: #163337db;
	}
	.entry {
		padding: 17px 46px 20px 18px;
		position: relative;
	}
	.entry h3 {
		font: 500 clamp(1.23rem, 1.75vw, 1.58rem)/1.2 var(--font-display);
		letter-spacing: -0.037em;
	}
	.entry p {
		color: #56685a;
		margin-top: 6px;
		font-size: 0.82rem;
		line-height: 1.5;
	}
	.open {
		position: absolute;
		top: 19px;
		right: 16px;
		color: #446450;
		transition: transform 0.2s;
	}
	@media (hover: hover) {
		.location:hover {
			transform: translateY(-4px);
			box-shadow: 0 12px 24px #253d3218;
			border-color: #a7bba8;
		}
		.location:hover .picture img {
			transform: scale(1.055);
		}
		.location:hover .open {
			transform: translateX(3px);
		}
	}
	.family-band {
		background: #e7ebde;
		border-block: 1px solid #d7ddca;
	}
	.family-inner {
		padding-block: 38px;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		gap: clamp(19px, 3vw, 43px);
		align-items: center;
	}
	.family-emblem {
		width: 76px;
		height: 90px;
		display: grid;
		place-items: center;
		border-radius: 40px 40px 14px 14px;
		border: 1px solid #a6b8a0;
		background: #dce6d5;
		color: #395945;
	}
	.family-story {
		max-width: 650px;
	}
	.family-story h2 {
		font-size: clamp(1.75rem, 3vw, 2.6rem);
	}
	.family-story p {
		color: #465d50;
		margin-top: 9px;
		line-height: 1.6;
		font-size: 0.88rem;
	}
	.family-entry {
		justify-self: start;
		color: #fff9e9;
		background: #284c40;
	}
	.family-entry:hover {
		background: #36634d;
		transform: translateY(-2px);
	}
	.nightfall :is(a, button):focus-visible {
		outline: 3px solid #ffe4a4;
		outline-offset: 4px;
	}
	@media (max-width: 870px) {
		.overture {
			max-width: 65%;
		}
		.locations {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.family-inner {
			grid-template-columns: auto 1fr;
		}
		.family-entry {
			grid-column: 2;
		}
	}
	@media (min-width: 641px) and (max-width: 870px) {
		.stage {
			padding-top: 50px;
			padding-bottom: 125px;
		}
		.wayfinder {
			bottom: 16px;
		}
	}
	@media (max-width: 640px) {
		.stage {
			flex-direction: column;
			align-items: stretch;
			min-height: 0;
			padding-top: clamp(225px, 63vw, 345px);
			padding-bottom: 33px;
		}
		.overture {
			max-width: none;
		}
		.panorama {
			height: clamp(345px, 76vw, 490px);
			object-position: 96% 46%;
			mask-image: linear-gradient(to bottom, black 0% 65%, transparent 100%);
		}
		.shade {
			background: linear-gradient(
				0deg,
				#102436 0%,
				#102436 39%,
				#102436ed 48%,
				#1024366b 62%,
				transparent 76%
			);
		}
		.lights {
			bottom: 35%;
		}
		.kicker {
			font-size: 0.61rem;
		}
		.overture h1 {
			margin: 12px 0 13px;
			line-height: 0.95;
			font-size: clamp(3.6rem, 12vw, 4.6rem);
		}
		.overture > p {
			font-size: 0.92rem;
			max-width: 445px;
		}
		.start-actions {
			margin-top: 19px;
			gap: 5px 17px;
		}
		.wayfinder {
			position: static;
			align-self: flex-start;
			border: none;
			border-top: 1px solid #c4cdb858;
			border-radius: 0;
			background: transparent;
			box-shadow: none;
			margin-top: 14px;
			padding: 11px 0 0;
			gap: 12px;
			max-width: 100%;
		}
		.wayfinder small {
			font-size: 0.54rem;
		}
		.wayfinder a {
			font-size: 1.07rem;
			min-height: 34px;
		}
		.wayfinder-copy {
			padding-left: 9px;
		}
		.compass-control {
			display: flex;
			align-items: center;
			min-height: 44px;
			gap: 7px;
		}
		.dial {
			width: 30px;
			height: 30px;
		}
		.dial-face {
			width: 23px;
			height: 23px;
		}
		.needle {
			height: 20px;
			width: 7px;
		}
		.spin {
			font-size: 0.65rem;
		}
		.guide {
			padding-block: 39px;
		}
		.guide-heading {
			align-items: flex-start;
			margin-bottom: 18px;
		}
		.guide-age {
			display: none;
		}
		.locations {
			gap: 11px;
		}
		.location {
			border-radius: 12px;
		}
		.picture {
			aspect-ratio: 1.6;
		}
		.seal {
			left: 8px;
			bottom: 7px;
			width: 27px;
			height: 27px;
		}
		.seal :global(svg) {
			width: 16px;
			height: 16px;
		}
		.entry {
			padding: 12px;
		}
		.entry h3 {
			font-size: 1.18rem;
			overflow-wrap: anywhere;
		}
		.entry p {
			font-size: 0.76rem;
		}
		.open {
			display: none;
		}
		.family-inner {
			display: flex;
			flex-wrap: wrap;
			gap: 15px;
		}
		.family-emblem {
			display: none;
		}
	}
	@media (max-width: 360px) {
		.locations {
			grid-template-columns: 1fr;
		}
		.location {
			display: grid;
			grid-template-columns: 31% 1fr;
		}
		.picture {
			height: 100%;
			min-height: 86px;
			aspect-ratio: auto;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.lights i {
			animation: none;
			opacity: 0.4;
		}
		.panorama,
		.location,
		.picture img,
		.open,
		.start,
		.family-entry,
		.needle {
			transition: none;
		}
		.panorama,
		.location:hover,
		.location:hover .picture img,
		.location:hover .open,
		.start:hover,
		.family-entry:hover {
			transform: none;
		}
	}
</style>
