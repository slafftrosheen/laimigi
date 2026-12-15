<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { getMessages, leagueLabel } from '#lib/i18n/index';
	import { atlasText } from '#lib/i18n/atlas';
	import { riverText } from '#lib/i18n/river-expedition';
	import { surveyText } from '#lib/i18n/river-survey';
	import { rangerText } from '#lib/i18n/ranger-camp';
	import { mailText } from '#lib/i18n/mail-run';
	import { readPlace } from '#lib/learning/atlas';
	import WorldExplorer from '#lib/components/WorldExplorer.svelte';
	import Emblem from '#lib/components/Emblem.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import LessonCard from '#lib/components/LessonCard.svelte';
	import RewardTrail from '#lib/components/RewardTrail.svelte';
	import { lessonSteps } from '#lib/learning/charts';
	import { latestUnfinishedLesson, heroRewardSummary } from '#lib/learning/presentation';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
	let m = $derived(getMessages(data.locale));
	let t = $derived(atlasText[data.locale]);
	let selected = $derived(readPlace(page.url.searchParams.get('place')));
	let lessons = $derived(
		data.lessons.filter((lesson) => !selected || lesson.location === selected)
	);
	let completedIds = $derived(
		new Set(
			data.progress
				.filter(
					(item) =>
						item.status === 'completed' &&
						data.lessons.some(
							(lesson) =>
								lesson.id === item.lesson_id && lesson.content_version === item.content_version
						)
				)
				.map((item) => item.lesson_id)
		)
	);
	let resume = $derived(latestUnfinishedLesson(data.lessons, data.progress, data.hero.id));
	let summary = $derived(heroRewardSummary(data.rewards, data.hero.id));
	let recent = $derived(lessonSteps(lessons, data.progress, data.hero.id));
</script>

<svelte:head><title>{data.hero.nickname} · {m.worldTitle}</title></svelte:head>
<div class="world-scene">
	<div class="container world-stage">
		<div class="hero-heading">
			<Emblem avatar={data.hero.avatar} size={66} />
			<div>
				<p class="atlas-overline">{t.world}</p>
				<h1>{data.hero.nickname}</h1>
			</div>
			<div class="hero-stat">
				<Icon name="compass" size={23} /><span>
					{m.level}
					{summary.level}<small>
						{summary.xp} XP · {leagueLabel(data.hero.age_band, data.locale)}
					</small>
				</span>
			</div>
		</div>
		<nav class="hero-shortcuts" aria-label={m.worldTitle}>
			<a href={resolve('/play/[heroId]/progress', { heroId: data.hero.id })}>
				<Icon name="crystal" size={17} />{m.report}
			</a>
			<a href="#ranger-camp"><Icon name="compass" size={17} />{rangerText[data.locale].title}</a>
			<a href="#mail-run"><Icon name="ferry" size={17} />{mailText[data.locale].title}</a>
			<a href="#river-expedition"><Icon name="ferry" size={17} />{riverText[data.locale].title}</a>
			<a href="#river-survey"><Icon name="eye" size={17} />{surveyText[data.locale].title}</a>
			<a href="#materials"><Icon name="library" size={17} />{m.availableLessons}</a>
		</nav>

		{#if resume}
			<a
				class="continue-discovery"
				href={resolve(`/learn/[lessonId]?hero=${data.hero.id}`, { lessonId: resume.id })}
			>
				<Icon name={resume.location} size={30} />
				<div>
					<small>{m.continueLesson}</small>
					<h2>{resume.title}</h2>
					<p>{m.continueAtStep}</p>
				</div>
				<Icon name="arrow" size={23} />
			</a>
		{/if}
		{#key data.hero.id}
			<WorldExplorer
				locale={data.locale}
				heroId={data.hero.id}
				avatar={data.hero.avatar}
				ageBand={data.hero.age_band}
				contentLocale={data.hero.locale}
			/>
		{/key}
	</div>
</div>
<div class="container hero-log">
	<section class="world-materials" id="materials">
		<div class="section-heading">
			<div>
				<div class="eyebrow">{selected ? m[selected] : m.allPlaces}</div>
				<h2>{m.availableLessons}</h2>
			</div>
			<div class="lesson-controls">
				{#if selected}<a
						class="text-link"
						href={resolve('/play/[heroId]#materials', { heroId: data.hero.id })}
					>
						{t.all}
					</a>{/if}
				<span class="badge">{data.hero.locale.toUpperCase()} · {data.hero.age_band}</span>
			</div>
		</div>
		{#if recent.length}
			<figure class="steps" aria-label={m.chartSteps}>
				<figcaption>{m.chartSteps}</figcaption>
				{#each recent as row (row.id)}
					<a href={resolve(`/learn/[lessonId]?hero=${data.hero.id}`, { lessonId: row.id })}>
						<span lang={data.hero.locale}>{row.title}</span>
						<strong>{row.done} / {row.total}</strong>
						<div class="segments" aria-hidden="true">
							{#each Array(row.total).keys() as i (i)}<i class:done={i < row.done}></i>{/each}
						</div>
					</a>
				{/each}
			</figure>
		{/if}
		{#if lessons.length}<div class="lesson-grid">
				{#each lessons as lesson (lesson.id)}<LessonCard
						{lesson}
						locale={data.locale}
						heroId={data.hero.id}
						completed={completedIds.has(lesson.id)}
						inProgress={data.progress.some(
							(item) =>
								item.lesson_id === lesson.id &&
								item.content_version === lesson.content_version &&
								item.status === 'in_progress'
						)}
					/>{/each}
			</div>{:else}<div class="empty-state">
				<div class="icon-disc"><Icon name={selected || 'compass'} size={27} /></div>
				<h3>{m.noLessons}</h3>
				<p>{m.noLessonsBody}</p>
				{#if selected}<a
						class="btn secondary small"
						href={resolve('/play/[heroId]#materials', { heroId: data.hero.id })}
					>
						{m.allPlaces}
					</a>{/if}
			</div>{/if}
	</section>

	<RewardTrail hero={data.hero} rewards={data.rewards} locale={data.locale} />
</div>

<style>
	.steps {
		margin: 0 0 24px;
		padding: 18px 22px;
		background: #fffdf6;
		color: var(--ink);
		border: 1px solid var(--line);
		border-radius: 18px;
	}
	.steps figcaption {
		font: 650 1.15rem var(--font-display);
		margin-bottom: 6px;
	}
	.steps a {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		gap: 7px 12px;
		color: var(--forest);
		font-size: 0.92rem;
		padding: 10px 0;
	}
	.steps a:hover span {
		text-decoration: underline;
	}
	.steps span {
		overflow-wrap: anywhere;
	}
	.segments {
		grid-column: 1/-1;
		display: flex;
		gap: 4px;
	}
	.segments i {
		flex: 1;
		height: 10px;
		border-radius: 4px;
		background: #e2e8d9;
	}
	.segments .done {
		background: #29735b;
	}
	.hero-heading,
	.hero-stat,
	.lesson-controls,
	.continue-discovery {
		display: flex;
		align-items: center;
	}
	.hero-heading {
		flex-wrap: wrap;
		gap: 16px;
		padding: 12px 0 22px;
	}
	.hero-heading h1 {
		font-size: clamp(2.3rem, 4.5vw, 4.2rem);
		overflow-wrap: anywhere;
	}
	.hero-heading > div {
		min-width: 0;
	}
	.hero-stat {
		margin-left: auto;
		gap: 9px;
		background: #163842;
		padding: 9px 15px;
		border: 1px solid #3c5862;
		border-radius: 14px;
		color: #ffe0a6;
		font-size: 0.88rem;
		font-weight: 700;
	}
	.hero-stat small {
		display: block;
		color: #cbdbd5;
		font-size: 0.72rem;
		font-weight: 500;
	}
	.hero-log {
		padding-block: 32px 60px;
	}
	.hero-shortcuts {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 12px;
	}
	.hero-shortcuts a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		gap: 7px;
		border: 1px solid #53675f;
		background: #193e43;
		color: #ffebc6;
		border-radius: 999px;
		padding: 6px 12px;
		font-size: 0.83rem;
	}
	.continue-discovery {
		margin-bottom: 14px;
		border-radius: 15px;
		gap: 16px;
		padding: 19px 22px;
		background: #214c48;
		color: #fcf4dc;
	}
	.continue-discovery > div {
		flex: 1;
		min-width: 0;
	}
	.continue-discovery h2 {
		overflow-wrap: anywhere;
		font-size: 1.65rem;
	}
	.continue-discovery p {
		font-size: 0.84rem;
	}
	.world-materials {
		padding: 22px 0 38px;
		scroll-margin-top: 12px;
	}
	.world-materials .eyebrow {
		margin-bottom: 7px;
	}
	.lesson-controls {
		gap: 14px;
		flex-wrap: wrap;
	}
	@media (max-width: 600px) {
		.hero-heading {
			gap: 9px;
		}
		.hero-stat {
			margin-left: 0;
		}
	}
</style>
