<script lang="ts">
	import { skyText } from '#lib/i18n/sky';
	import { pondText } from '#lib/i18n/pond';
	import { asset, resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { formatMessage, getMessages, leagueLabel } from '#lib/i18n/index';
	import Emblem from '#lib/components/Emblem.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Notice from '#lib/components/Notice.svelte';
	import HeroForm from '#lib/components/HeroForm.svelte';
	import RewardTrail from '#lib/components/RewardTrail.svelte';
	import { atlasProgressText } from '#lib/i18n/atlas-progress';
	import { mailText } from '#lib/i18n/mail-run';
	import { rangerText } from '#lib/i18n/ranger-camp';
	import { surveyText } from '#lib/i18n/river-survey';
	import { summarizeAtlas } from '#lib/learning/atlas-progress';
	import type { PageProps } from './$types';
	let { data, form }: PageProps = $props();
	let m = $derived(getMessages(data.locale));
	let atlasCopy = $derived(atlasProgressText[data.locale]);
	let mail = $derived(mailText[data.locale]);
	let ranger = $derived(rangerText[data.locale]);
	let atlasByHero = $derived(
		Object.groupBy(data.atlasProgress ?? [], (row) => row.child_profile_id)
	);
	let confirmId = $state('');
	let values = $derived(form && 'values' in form ? form.values : undefined);
</script>

<svelte:head><title>{m.family} · Laimīgi bērni</title></svelte:head>
<div class="container">
	<div class="page-heading">
		<div class="eyebrow"><Icon name="family" size={16} />{m.family}</div>
		<h1>{m.familyTitle}</h1>
		<p>{m.familyIntro}</p>
	</div>
	<Notice {form} locale={data.locale} />
	<div class="family-layout content-section">
		<section>
			<div class="section-heading">
				<h2>{m.yourHeroes}</h2>
				<span class="badge">{data.heroes.length}</span>
			</div>
			{#if !data.heroes.length}<div
					class="empty-state expedition"
					style:--view={'url("' + asset('world/discovery-hero.webp') + '")'}
				>
					<h3>{m.noHeroes}</h3>
					<p>{m.noHeroesBody}</p>
					<a class="text-link" href="#create-hero">{m.newHero}<Icon name="arrow" size={16} /></a>
				</div>
			{:else}<div class="hero-grid">
					{#each data.heroes as hero (hero.id)}
						{@const started = data.progress.filter(
							(item) => item.child_profile_id === hero.id && item.status === 'in_progress'
						).length}
						{@const atlasSummary = summarizeAtlas(
							(atlasByHero[hero.id] ?? []).map((row) => row.mark),
							hero.age_band
						)}
						<article class="hero-card">
							<div class="hero-card-top">
								<span class="badge">{hero.age_band}</span><span>{hero.locale.toUpperCase()}</span>
							</div>
							<div class="hero-card-identity">
								<Emblem avatar={hero.avatar} size={100} />
								<div>
									<h3>{hero.nickname}</h3>
									<p>{leagueLabel(hero.age_band, data.locale)}</p>
								</div>
							</div>
							<div class="hero-card-progress">
								<RewardTrail
									{hero}
									rewards={data.rewards}
									locale={data.locale}
									compact
								/>{#if started}<p class="started-count">
										<Icon name="clock" size={14} />{m.startedLessons}: {started}
									</p>{/if}
								<a class="text-link" href={resolve('/play/[heroId]/progress', { heroId: hero.id })}>
									{m.report}
								</a>
							</div>
							<section class="hero-atlas" aria-label={atlasCopy.label}>
								<h4><Icon name="compass" size={16} />{atlasCopy.label}</h4>
								{#if data.atlasProgress}
									<p>
										{formatMessage(atlasCopy.stations, {
											count: atlasSummary.stations,
											total: atlasSummary.totalStations
										})}
										<span aria-hidden="true">·</span>
										{formatMessage(atlasCopy.chapters, {
											count: atlasSummary.chapters,
											total: atlasSummary.totalChapters
										})}
									</p>
									<dl>
										<div>
											<dt>{ranger.badges}</dt>
											<dd>{atlasSummary.patches}/{atlasSummary.totalPatches}</dd>
										</div>
										<div>
											<dt>{mail.stamps}</dt>
											<dd>{atlasSummary.postStamps}/{atlasSummary.totalPosts}</dd>
										</div>
										<div>
											<dt>{mail.perfect}</dt>
											<dd>{atlasSummary.seals}/{atlasSummary.totalPosts}</dd>
										</div>
										<div>
											<dt>{surveyText[data.locale].title}</dt>
											<dd>{atlasSummary.surveys}/{atlasSummary.totalSurveys}</dd>
										</div>
										<div>
											<dt>{pondText(data.locale).title}</dt>
											<dd>{atlasSummary.pond}/2</dd>
										</div>
										<div>
											<dt>{skyText(data.locale).lift}</dt>
											<dd>{atlasSummary.lift}/3</dd>
										</div>
										<div>
											<dt>{skyText(data.locale).gears}</dt>
											<dd>{atlasSummary.gears}/3</dd>
										</div>
										<div>
											<dt>{skyText(data.locale).medals}</dt>
											<dd>{atlasSummary.medals}/6</dd>
										</div>
									</dl>
									<progress
										max="6"
										value={atlasSummary.medals}
										aria-label={skyText(data.locale).medals}
									></progress>
								{:else}
									<p>{atlasCopy.unavailable}</p>
								{/if}
							</section>
							<form method="POST" action={resolve('/play/[heroId]/enter', { heroId: hero.id })}>
								<button class="btn block">{m.enterWorld}<Icon name="arrow" size={17} /></button>
							</form>
							<details class="hero-edit" open={values?.hero_id === hero.id}>
								<summary><Icon name="settings" size={16} />{m.editHero}</summary><HeroForm
									{hero}
									locale={data.locale}
									values={values?.hero_id === hero.id ? values : undefined}
								/>
							</details>
							<details class="detail-actions">
								<summary>{m.removeHero}</summary>
								<p class="small muted">{m.removeHeroWarning}</p>
								<form method="POST" action="?/removeHero" use:enhance>
									<input type="hidden" name="hero_id" value={hero.id} /><label class="check-field">
										<input
											type="checkbox"
											required
											checked={confirmId === hero.id}
											onchange={(event) => (confirmId = event.currentTarget.checked ? hero.id : '')}
										/><span>{m.confirmRemove}</span>
									</label><button class="btn danger small" disabled={confirmId !== hero.id}>
										{m.remove}
									</button>
								</form>
							</details>
						</article>
					{/each}
				</div>{/if}
			<div class="source-note spacer-top">{m.familyHint}</div>
		</section>
		<aside class="panel" id="create-hero">
			<div class="eyebrow"><Icon name="plus" size={15} />{m.newHero}</div>
			<h2>{m.newHero}</h2>
			<HeroForm locale={data.locale} values={!values?.hero_id ? values : undefined} />
		</aside>
	</div>
</div>

<style>
	.expedition {
		background:
			linear-gradient(90deg, #062637f7, #0b3346ef 40%, #0b334617 85%),
			var(--view) 66% center / cover;
		text-align: left;
		border: 0;
		border-radius: 22px;
		color: #fff4d9;
		padding: clamp(24px, 4vw, 48px);
	}
	.expedition h3 {
		max-width: 16ch;
		margin-top: 0;
		font-size: clamp(1.7rem, 3vw, 2.4rem);
		line-height: 1.12;
	}
	.expedition p {
		max-width: min(65%, 36ch);
		margin-inline: 0;
		color: #fffbf2;
		font-size: 0.95rem;
	}
	.expedition a {
		color: #ffdc81;
		font-size: 0.94rem;
	}
	@media (max-width: 600px) {
		.expedition {
			padding-top: 120px;
			background:
				linear-gradient(0deg, #062637 1%, #062637ed 55%, transparent 100%),
				var(--view) 80% top/cover;
		}
		.expedition p {
			max-width: 100%;
		}
	}

	.family-layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 340px;
		align-items: start;
		gap: 32px;
	}
	.hero-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 20px;
		align-items: start;
	}
	.hero-card {
		min-width: 0;
		background: var(--paper);
		border: 1px solid var(--line);
		border-radius: 16px;
		padding: 23px;
	}
	.hero-card-top {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	.hero-card-top > span:last-child {
		font-size: 0.61rem;
		color: var(--muted);
		font-weight: 650;
	}
	.hero-card-identity {
		display: flex;
		gap: 20px;
		align-items: center;
		margin: 18px 0;
		padding: 14px 10px;
		background: linear-gradient(115deg, #dbf1e7, #fff3d4);
		border-radius: 18px;
	}
	.hero-card-identity > div {
		min-width: 0;
	}
	.hero-card h3 {
		font-family: var(--font-display);
		font-size: 1.8rem;
		font-weight: 400;
		letter-spacing: -0.03em;
		overflow-wrap: anywhere;
	}
	.hero-card-identity p {
		font-size: 0.68rem;
		color: var(--muted);
		margin-top: 7px;
	}
	.hero-card-progress {
		padding: 19px 0;
		margin-bottom: 20px;
		border-block: 1px solid var(--line);
	}
	.started-count {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-top: 13px;
		font-size: 0.64rem;
		color: var(--muted);
	}
	.hero-edit {
		margin-top: 18px;
		padding-bottom: 15px;
		border-bottom: 1px solid var(--line);
	}
	.hero-edit > summary {
		display: flex;
		align-items: center;
		gap: 8px;
		cursor: pointer;
		font-size: 0.75rem;
		font-weight: 650;
		padding: 3px 0;
	}
	.hero-edit[open] > summary {
		margin-bottom: 22px;
	}
	.detail-actions p {
		margin: 13px 0;
		font-size: 0.72rem;
	}
	.detail-actions .check-field {
		font-size: 0.71rem;
	}
	.hero-card .detail-actions {
		margin-top: 16px;
	}
	.hero-card .detail-actions summary {
		font-size: 0.67rem;
	}
	#create-hero {
		scroll-margin-top: 25px;
	}
	#create-hero h2 {
		font-size: 1.9rem;
		margin: 14px 0 23px;
	}
	.hero-atlas {
		margin-bottom: 15px;
		padding: 10px 12px;
		background: var(--play-cream);
		color: var(--play-ink);
		border: 1px solid #e8dbc1;
		border-radius: 12px;
	}
	.hero-atlas h4 {
		margin: 0;
		display: flex;
		align-items: center;
		gap: 6px;
		font-family: var(--font-play-display);
	}
	.hero-atlas p {
		margin: 3px 0 0;
		font-size: 0.8rem;
		color: var(--play-muted);
	}
	.hero-atlas p span {
		padding-inline: 2px;
	}
	.hero-atlas progress {
		width: 100%;
		accent-color: #147469;
	}
	.hero-atlas dl {
		margin: 9px 0 0;
		padding-top: 7px;
		border-top: 1px solid #e8dbc1;
		font-size: 0.76rem;
		line-height: 1.65;
	}
	.hero-atlas dl div {
		display: flex;
		justify-content: space-between;
		gap: 8px;
	}
	.hero-atlas dd {
		margin: 0;
		font-variant-numeric: tabular-nums;
		font-weight: 650;
	}
	@media (max-width: 1120px) {
		.hero-grid {
			grid-template-columns: 1fr;
		}
	}
	@media (max-width: 800px) {
		.family-layout {
			grid-template-columns: 1fr;
		}
		.hero-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (max-width: 600px) {
		.hero-grid {
			grid-template-columns: 1fr;
		}
		.hero-card {
			padding: 23px;
		}
		.hero-card-identity {
			gap: 18px;
		}
	}
</style>
