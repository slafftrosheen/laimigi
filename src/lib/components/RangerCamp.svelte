<script lang="ts">
	import TrailGuide from './TrailGuide.svelte';
	import { asset } from '$app/paths';
	import { tick } from 'svelte';
	import type { AgeBand, Locale, ChildProfile } from '#lib/types';
	import { rangerText } from '#lib/i18n/ranger-camp';
	import { openJournalMarks, type StampStorage } from '#lib/learning/journal-marks';
	import {
		canStep,
		landmarks,
		rangerCollection,
		rangerMark,
		rangerMarks,
		rangerRoles,
		rangerTrail,
		toolsByRole,
		type RangerRole,
		type RangerTool
	} from '#lib/learning/ranger-camp';
	import Emblem from './Emblem.svelte';
	import Icon from './Icon.svelte';
	let {
		locale,
		contentLocale,
		band,
		heroId,
		avatar,
		storage,
		mounted
	}: {
		locale: Locale;
		contentLocale: Locale;
		band: AgeBand;
		heroId?: string;
		avatar?: ChildProfile['avatar'];
		storage?: StampStorage | null;
		mounted: boolean;
	} = $props();
	const id = $props.id();
	let ui = $derived(rangerText[locale]);
	let copy = $derived(rangerText[contentLocale]);
	let journal = $derived(openJournalMarks(rangerCollection, rangerMarks, heroId, storage));
	let badges = $derived(rangerRoles.filter((role) => $journal.includes(rangerMark(band, role))));
	let mission = $state<RangerRole | null>(null);
	let position = $state(0);
	let visited = $state(0);
	let result = $state<'earned' | 'already' | null>(null);
	let feedback = $state<'blocked' | 'retry' | null>(null);
	let mapEl = $state<HTMLDivElement>();
	let campEl: HTMLElement;
	let trail = $derived(rangerTrail(band, mission ?? 'scout'));
	let target = $derived(trail.stops[visited]);
	let targetCell = $derived(target ? trail.cells.indexOf(landmarks[target]) : 0);
	let encounter = $derived(!!target && position === targetCell);
	const icons: Record<string, string> = {
		C: 'school',
		S: 'cartography',
		K: 'sun',
		B: 'leaf',
		'~': 'wave',
		'.': 'spark'
	};
	const toolIcons = { compass: 'compass', lantern: 'sun', lens: 'eye' };
	function cellLabel(tile: string) {
		const role = rangerRoles.find((role) => landmarks[role] === tile);
		return role
			? copy.sites[role]
			: tile === 'C'
				? copy.camp
				: tile === '~'
					? copy.river
					: copy.path;
	}
	async function start(role: RangerRole) {
		mission = role;
		position = 0;
		visited = 0;
		result = null;
		feedback = null;
		await focusPosition();
	}
	async function focusPosition() {
		await tick();
		mapEl
			?.querySelector<HTMLButtonElement>(`[data-cell="${position}"]`)
			?.focus({ preventScroll: true });
	}
	async function leave() {
		const prior = mission;
		mission = null;
		result = null;
		feedback = null;
		await tick();
		campEl.querySelector<HTMLButtonElement>(`[data-role="${prior}"]`)?.focus();
	}
	async function move(to: number) {
		if (!mission || result || position === to) return;
		if (!canStep(trail.cells, trail.width, position, to)) {
			feedback = 'blocked';
			return;
		}
		position = to;
		feedback = null;
		if (!target && position === 0) {
			result = badges.includes(mission) ? 'already' : 'earned';
			journal.mark(rangerMark(band, mission));
			await tick();
			campEl.querySelector<HTMLButtonElement>('[data-return]')?.focus();
		} else await focusPosition();
	}
	function keyMove(event: KeyboardEvent) {
		const offsets: Record<string, number> = {
			ArrowUp: -trail.width,
			ArrowDown: trail.width,
			ArrowLeft: -1,
			ArrowRight: 1
		};
		if (Object.hasOwn(offsets, event.key)) {
			event.preventDefault();
			void move(position + offsets[event.key]);
		}
	}
	function useTool(tool: RangerTool) {
		if (!encounter || !target) return;
		if (tool !== toolsByRole[target]) {
			feedback = 'retry';
			return;
		}
		visited += 1;
		feedback = null;
		void focusPosition();
	}
</script>

<section class="camp" id="ranger-camp" aria-labelledby={id} bind:this={campEl}>
	<div class="poster" class:playing={!!mission}>
		<img src={asset('world/ranger-camp.webp')} alt="" width="1200" height="674" loading="lazy" />
		<div class="poster-title"><h2 {id}>{ui.title}</h2></div>
	</div>
	<div class="camp-body" style:--patches={'url("' + asset('world/ranger-patches.webp') + '")'}>
		<div class="rank">
			<span
				class="patch tiny"
				data-patch={badges.length === 3 ? 'guide' : (badges.at(-1) ?? 'scout')}
				aria-hidden="true"
			></span><span>{ui.rank}<strong>{ui.ranks[badges.length]}</strong></span><span class="count">
				{ui.badges} · {badges.length}/3
			</span>
		</div>
		{#if !mission}
			<p lang={contentLocale}>{copy.intro}</p>
			<div class="assignments">
				{#each rangerRoles as role (role)}
					<button type="button" data-role={role} onclick={() => start(role)} disabled={!mounted}>
						<span class="patch" data-patch={role}></span>
						<span><small>{ui.roles[role]}</small><strong>{ui.quests[role]}</strong></span>
						<Icon name={badges.includes(role) ? 'check' : 'arrow'} size={18} />
					</button>
				{/each}
			</div>
			{#if badges.length === 3}<div class="master">
					<span class="patch" data-patch="guide"></span>{ui.master}
				</div>{/if}
		{:else if result}
			<div class="award" role="status">
				<Emblem {avatar} happy size={56} />
				<span class="patch" data-patch={mission}></span>
				<div>
					<small>{ui[result]}</small>
					<h3>{ui.roles[mission]}</h3>
					{#if badges.length === 3}<strong>{ui.master}</strong>{/if}
				</div>
			</div>
			<button class="action" type="button" onclick={leave} data-return>
				{ui.again}<Icon name="arrow" size={18} />
			</button>
		{:else}
			<div class="quest-title">
				<h3>{ui.quests[mission]}</h3>
				<button class="leave" type="button" onclick={leave}>{ui.leave}</button>
			</div>
			<TrailGuide
				{avatar}
				{locale}
				{contentLocale}
				scene={asset('world/ranger-camp.webp')}
				topic={encounter ? 'tool' : 'ranger'}
			/>
			<div class="patrol">
				<div
					class="map"
					role="group"
					aria-label={ui.quests[mission]}
					style:--columns={trail.width}
					bind:this={mapEl}
				>
					{#each trail.cells.split('') as tile, i (i)}
						<button
							data-cell={i}
							data-tile={tile}
							class:here={i === position}
							class:goal={i === targetCell}
							type="button"
							aria-label={`${cellLabel(tile)}, ${Math.floor(i / trail.width) + 1}, ${(i % trail.width) + 1}${i === position ? ', ' + ui.you : ''}`}
							onclick={() => move(i)}
							onkeydown={keyMove}
						>
							<Icon name={icons[tile]} size={tile === '.' ? 12 : 24} />
							{#if i === position}<span class="pawn" aria-hidden="true">
									<Emblem {avatar} size={66} happy={encounter} />
								</span>{/if}
						</button>
					{/each}
				</div>
				<div class="instructions">
					<small>{ui.progress} · {visited}/{trail.stops.length}</small>
					<div aria-live="polite" lang={contentLocale}>
						<h4>
							{encounter
								? copy.sites[target]
								: target
									? copy.go + ' · ' + copy.sites[target]
									: copy.home}
						</h4>
						{#if encounter}<p>{copy.clues[target]}</p>{:else}<p>{copy.walk}</p>{/if}
					</div>
					{#if encounter}
						<div class="kit" role="group" aria-label={ui.pack}>
							{#each Object.values(toolsByRole) as tool (tool)}
								<button type="button" onclick={() => useTool(tool)}>
									<Icon name={toolIcons[tool]} size={19} />{ui.tools[tool]}
								</button>
							{/each}
						</div>
					{/if}
					<span class="feedback" role="status">{feedback ? ui[feedback] : ''}</span>
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	.camp {
		margin-block: 24px;
		background: var(--play-cream, #fff8ec);
		color: var(--play-ink, #253046);
		border-radius: 20px;
		overflow: hidden;
		scroll-margin-top: 16px;
		font-family: var(--font-play-body, inherit);
	}
	.poster {
		position: relative;
		isolation: isolate;
		height: clamp(170px, 27vw, 310px);
	}
	.poster img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 46%;
	}
	.poster-title {
		position: absolute;
		inset: auto 0 0;
		padding: 34px clamp(16px, 3vw, 34px) 16px;
		background: linear-gradient(transparent, rgba(15, 39, 47, 0.94));
		color: white;
	}
	.camp h2,
	.camp h3,
	.camp h4 {
		font-family: var(--font-play-display);
		color: inherit;
		margin: 0;
	}
	.poster h2 {
		font-size: clamp(1.7rem, 4vw, 2.7rem);
	}
	.poster.playing {
		height: 140px;
	}
	.camp-body {
		padding: clamp(16px, 3vw, 32px);
		display: grid;
		gap: 16px;
	}
	.rank,
	.master,
	.award,
	.quest-title,
	.action,
	.kit button {
		display: flex;
		gap: 10px;
		align-items: center;
	}
	.rank,
	.instructions small,
	.camp small {
		font-size: 0.84rem;
		font-weight: 600;
	}
	.rank strong,
	.assignments strong {
		display: block;
		font-size: 1.02rem;
	}
	.rank .count,
	.quest-title .leave {
		margin-left: auto;
		text-align: right;
	}
	.patch {
		background-image: var(--patches);
		background-size: 200% 200%;
		background-position: 0 0;
		display: inline-block;
		flex: none;
		width: 54px;
		height: 54px;
		border-radius: 50%;
	}
	.patch[data-patch='keeper'] {
		background-position: 100% 0;
	}
	.patch[data-patch='botanist'] {
		background-position: 0 100%;
	}
	.patch[data-patch='guide'] {
		background-position: 100% 100%;
	}
	.tiny {
		width: 38px;
		height: 38px;
	}
	.camp p {
		margin: 0;
		line-height: 1.5;
		color: #374258;
	}
	.assignments {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 10px;
	}
	.camp button {
		cursor: pointer;
		color: inherit;
		font: inherit;
	}
	.assignments button,
	.kit button,
	.leave {
		background: #fffcf5;
		border: 1px solid #a99e88;
		border-radius: 12px;
		min-height: 44px;
	}
	.assignments button {
		display: flex;
		align-items: center;
		gap: 8px;
		text-align: left;
		padding: 12px;
	}
	.assignments button :global(svg) {
		margin-left: auto;
		flex: none;
	}
	.camp button:focus-visible {
		outline: 3px solid #18568f;
		outline-offset: 2px;
	}
	.master,
	.award {
		background: #ffe5a6;
		padding: 14px;
		border-radius: 14px;
		font-weight: 700;
	}
	.action {
		justify-self: start;
		background: #24364a;
		border: 0;
		border-radius: 10px;
		padding: 12px 18px;
		color: white !important;
	}
	.leave,
	.kit button {
		padding: 8px 12px;
	}
	.patrol {
		display: grid;
		grid-template-columns: minmax(0, 360px) minmax(0, 1fr);
		gap: clamp(14px, 3vw, 32px);
	}
	.map {
		align-self: start;
		display: grid;
		grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
		gap: 4px;
		padding: 8px;
		background: #d8d1b0;
		border: 2px solid #a69c78;
		border-radius: 12px;
	}
	.map button {
		position: relative;
		display: grid;
		place-items: center;
		aspect-ratio: 1;
		border-radius: 8px;
		background: #f9edc7;
		border: 1px solid #c8b98b;
		color: #4f553c;
	}
	.map button[data-tile='~'] {
		background: #8fc5db;
		color: #245975;
	}
	.map button.goal {
		box-shadow: inset 0 0 0 3px #b56a23;
		background: #ffdd8c;
	}
	.map button.here {
		background: #b7dfc8;
		color: #204537;
	}
	.pawn {
		position: absolute;
		width: 74%;
		right: 2%;
		bottom: 3%;
		line-height: 0;
		pointer-events: none;
		filter: drop-shadow(0 1px 2px #fffad4);
		animation: step 0.22s ease-out;
	}
	@keyframes step {
		from {
			transform: translateY(-22%) rotate(-7deg);
		}
	}
	.instructions {
		align-self: center;
		display: grid;
		gap: 10px;
	}
	.instructions h4 {
		font-size: 1.23rem;
		margin-bottom: 8px;
	}
	.kit {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.kit button {
		gap: 5px;
	}
	.feedback {
		min-height: 1.3em;
		font-weight: 700;
		color: #713f28;
	}
	@media (max-width: 840px) {
		.assignments {
			grid-template-columns: 1fr;
		}
		.assignments button {
			padding: 8px 12px;
		}
		.assignments .patch {
			width: 44px;
			height: 44px;
		}
	}
	@media (max-width: 650px) {
		.patrol {
			grid-template-columns: 1fr;
		}
		.map {
			width: min(100%, 340px);
		}
		.poster.playing {
			height: 110px;
		}
		.leave {
			font-size: 0.84rem !important;
		}
		.rank {
			flex-wrap: wrap;
		}
	}
</style>
