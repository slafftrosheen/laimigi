<script lang="ts">
	import { formatMessage } from '#lib/i18n/index';
	import { ferryGameCopy } from '#lib/i18n/ferry-game';
	import type { FerryChart, FerryDock, FerryFrame, FerryMove } from '#lib/learning/night-ferry';
	import type { Locale } from '#lib/types';
	import FerrySymbol from './FerrySymbol.svelte';

	let {
		chart,
		frames,
		frame,
		sailing,
		hinted,
		enabled,
		locale,
		onpick
	}: {
		chart: FerryChart;
		frames: FerryFrame[];
		frame: FerryFrame;
		sailing: boolean;
		hinted?: FerryMove;
		enabled: boolean;
		locale: Locale;
		onpick: (dock: FerryDock) => void;
	} = $props();
	const key = $props.id();
	let t = $derived(ferryGameCopy[locale]);
	let points = $derived(new Map(chart.nodes.map((node) => [node.id, node])));
	let boat = $derived(points.get(frame.dock)!);
	let trace = $derived(
		frames
			.map((stop) => {
				const { x, y } = points.get(stop.dock)!;
				return x + ',' + y;
			})
			.join(' ')
	);
	function buttonLabel(dock: FerryDock) {
		if (frame.dock === dock) return t.docks[dock] + ' · ' + t.here;
		const channel = chart.channels.find(
			({ a, b }) => (a === frame.dock && b === dock) || (b === frame.dock && a === dock)
		);
		if (!channel || chart.budget === null) return t.docks[dock];
		return [
			t.docks[dock],
			formatMessage(t.leg, { cost: channel.cost }),
			channel.tide && (channel.tide === 'high' ? t.highGate : t.lowGate)
		]
			.filter(Boolean)
			.join(' · ');
	}
</script>

<div class="chart" role="group" aria-label={t.chart}>
	<svg class="water" viewBox="0 0 420 240" preserveAspectRatio="none" aria-hidden="true">
		<defs>
			<linearGradient id={key + '-river'} x1="0" y1="1" x2="1" y2="0">
				<stop offset="0" stop-color="#24555d" /><stop offset=".54" stop-color="#26656c" /><stop
					offset="1"
					stop-color="#193e49"
				/>
			</linearGradient>
			<pattern id={key + '-grid'} width="24" height="24" patternUnits="userSpaceOnUse">
				<path d="M0 24V0h24" fill="none" stroke="#aad6ba" stroke-width=".6" opacity=".23" />
				<path
					d="M10 13q2-2 4 0 2 1 4-1"
					fill="none"
					stroke="#b0daca"
					stroke-width=".65"
					opacity=".19"
				/>
			</pattern>
		</defs>
		<rect width="420" height="240" fill={'url(#' + key + '-river)'} />
		<rect width="420" height="240" fill={'url(#' + key + '-grid)'} />
		<g fill="none" stroke="#85b4a7" stroke-width=".9" opacity=".58">
			<path d="M-14 43q31 14 72-15 22-14 61-19t82-17m-213 61q31 16 76-16 22-14 69-22" />
			<path d="M297-6q6 24 49 28t39 15 46 22m-145-65q8 31 57 36t38 15 58 24" />
			<path d="M-12 173q37 4 47 32t77 41m-129-84q48 5 58 40t89 43" />
			<path d="M293 244q17-28 65-32 31-2 43-22t42-22m-161 78q18-33 78-42 30-3 41-24t42-21" />
		</g>
		<g fill="#54765f" stroke="#8e9d73" stroke-width="2.2">
			<path d="M-8-2h132q-22 9-52 14T35 28 0 34Z" /><path
				d="M335-4h92v44q-18-4-24-16T365 11 335-4Z"
			/>
			<path d="M-6 194q20 4 29 22t54 30H-7Z" /><path d="M316 243q14-18 51-20t47-29l16-8v60Z" />
		</g>
		<g fill="#294f46" opacity=".95">
			<path
				d="m15 22 5-16 5 16zm8-3 4-12 5 12zm13-6 3-9 4 9zM395 17l5-15 6 15zm12 4 4-12 5 12zM22 234l4-12 4 12zm352 1 5-16 6 16zm13-4 5-14 5 14z"
			/>
		</g>
		<g stroke="#c7d2a2" fill="none" opacity=".67" stroke-width="1.1">
			<path d="M164 92q5-4 10-1t10-1m55 55q5-4 11-1t9-1m-75 32q5-4 10-1t11-1m72-103q5-4 10-1t9-1" />
		</g>
	</svg>
	<svg class="tracks" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
		{#each chart.channels as channel (channel.a + channel.b)}
			{@const a = points.get(channel.a)!}
			{@const b = points.get(channel.b)!}
			<line
				x1={a.x}
				y1={a.y}
				x2={b.x}
				y2={b.y}
				stroke="#bbe1ce"
				stroke-width="1.6"
				stroke-dasharray="3 4"
				vector-effect="non-scaling-stroke"
			/>
		{/each}
		{#if frames.length > 1}
			<polyline
				points={trace}
				fill="none"
				stroke="#f9d183"
				stroke-linejoin="round"
				stroke-linecap="round"
				stroke-width="3.4"
				vector-effect="non-scaling-stroke"
			/>
		{/if}
	</svg>
	{#if chart.budget !== null}
		{#each chart.channels as channel (channel.a + channel.b)}
			{@const a = points.get(channel.a)!}
			{@const b = points.get(channel.b)!}
			<span
				class="price"
				aria-hidden="true"
				style:left={(a.x + b.x) / 2 + '%'}
				style:top={(a.y + b.y) / 2 + '%'}
			>
				{channel.cost}{#if channel.tide}<i class:amber={channel.tide === 'high'}>
						{channel.tide === 'high' ? '▲' : '●'}
					</i>{/if}
			</span>
		{/each}
	{/if}
	{#each chart.nodes as node (node.id)}
		<button
			type="button"
			class="dock"
			class:here={node.id === frame.dock}
			class:hinted={hinted === node.id}
			style:left={node.x + '%'}
			style:top={node.y + '%'}
			disabled={!enabled}
			data-ferry-dock={node.id}
			aria-label={buttonLabel(node.id)}
			aria-current={node.id === frame.dock ? 'location' : undefined}
			onclick={() => onpick(node.id)}
		>
			<span class="seal"><FerrySymbol name={node.id} size={26} /></span>
			<span class="place-name">{t.docks[node.id]}</span>
		</button>
	{/each}
	<span
		class="boat"
		class:sailing
		aria-hidden="true"
		style:left={boat.x + '%'}
		style:top={boat.y + '%'}
	>
		<FerrySymbol name="boat" size={24} />
	</span>
</div>

<style>
	.chart {
		position: relative;
		isolation: isolate;
		width: 100%;
		height: clamp(206px, 49vw, 280px);
		overflow: hidden;
		border-block: 1px solid #6e948a;
		background: #25575d;
	}
	.water,
	.tracks {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.dock {
		position: absolute;
		transform: translate(-50%, -50%);
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: #f5f2d6;
		cursor: pointer;
	}
	.dock:disabled {
		cursor: default;
	}
	.seal {
		width: 35px;
		height: 35px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		border: 2px solid #263f42;
		outline: 1px solid #d3ce9b;
		background: radial-gradient(circle at 38% 25%, #fff0c6, #d4c69d);
		box-shadow: 0 2px 4px #183b3a93;
		transition: transform 0.15s;
	}
	.dock:not(:disabled):hover .seal {
		transform: scale(1.09);
	}
	.dock:focus-visible {
		z-index: 3;
		outline: 3px solid #fff0a8;
		outline-offset: 2px;
		border-radius: 50%;
	}
	.dock.here .seal {
		outline: 2px solid #ffc15e;
	}
	.dock.hinted .seal {
		outline: 3px dotted #fff4ae;
		outline-offset: 3px;
	}
	.place-name {
		position: absolute;
		top: calc(50% + 17px);
		white-space: nowrap;
		border-radius: 3px;
		background: #163a40;
		color: #fff2cb;
		padding: 1px 3px;
		font: 700 clamp(0.59rem, 1.35vw, 0.79rem)/1.25 var(--font-body, system-ui);
	}
	.dock:first-of-type .place-name {
		left: 0;
	}
	.dock:last-of-type .place-name {
		right: 0;
	}
	.price {
		pointer-events: none;
		position: absolute;
		transform: translate(-50%, -50%);
		display: flex;
		align-items: center;
		gap: 2px;
		padding: 1px 4px;
		color: #f9e9b9;
		background: #173e46;
		border: 1px solid #9eb4a1;
		border-radius: 5px;
		font: 750 0.72rem/1.2 var(--font-body, system-ui);
	}
	.price i {
		color: #94dafe;
		font: 0.72em/1 system-ui;
	}
	.price i.amber {
		color: #ffd381;
	}
	.boat {
		pointer-events: none;
		z-index: 2;
		position: absolute;
		transform: translate(-50%, calc(-100% - 16px));
		filter: drop-shadow(0 2px 1px #14383d);
	}
	.boat.sailing {
		transition:
			top 0.32s ease-in-out,
			left 0.32s ease-in-out;
	}
	@media (min-width: 550px) {
		.seal {
			width: 41px;
			height: 41px;
		}
		.place-name {
			top: calc(50% + 19px);
		}
		.price {
			font-size: 0.84rem;
			padding: 2px 6px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.boat.sailing,
		.seal {
			transition: none;
		}
	}
</style>
