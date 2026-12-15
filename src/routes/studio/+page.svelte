<script lang="ts">
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { getMessages, localeNames, locationLabel, leagueLabel } from '#lib/i18n/index';
	import { AGE_BANDS, LOCALES, LOCATIONS } from '#lib/types';
	import Icon from '#lib/components/Icon.svelte';
	import Notice from '#lib/components/Notice.svelte';
	import LessonForm from '#lib/components/LessonForm.svelte';
	import type { PageProps } from './$types';
	let { data, form }: PageProps = $props();
	let m = $derived(getMessages(data.locale));
	let filtered = $derived(Object.values(data.filters).some(Boolean));
	let query = $derived(new URLSearchParams(data.filters).toString());
	let confirmId = $state('');
</script>

<svelte:head><title>{m.studio} · Laimīgi bērni</title></svelte:head>
<div class="container">
	<div class="page-heading split">
		<div>
			<div class="eyebrow"><Icon name="workshop" size={16} />{m.studio}</div>
			<h1>{m.studioTitle}</h1>
			<p>{m.studioIntro}</p>
		</div>
		<div class="studio-links">
			<a class="btn" href={resolve('/studio/stem')}>
				<Icon name="workshop" size={18} />{m.stemLibrary}
			</a>
			<a class="btn secondary" href={resolve('/studio/coverage')}>
				<Icon name="globe" size={18} />{m.coverage}
			</a>
			<a class="btn secondary" href={resolve('/studio/assistant')}>
				<Icon name="spark" size={18} />{m.assistant}
			</a>
		</div>
	</div>
	<Notice {form} locale={data.locale} />
	<div class="studio-layout content-section">
		<section>
			<div class="section-heading">
				<h2>{m.materials}</h2>
				<span class="badge">{data.lessons.length}</span>
			</div>
			{#if data.lessons.length || filtered || data.page > 1}
				{#key query}
					<form class="studio-filters" method="GET" aria-label={m.filter}>
						<label class="field">
							<span>{m.status}</span>
							<select name="status">
								<option value="">{m.allStatuses}</option>
								<option value="draft" selected={data.filters.status === 'draft'}>{m.draft}</option>
								<option value="published" selected={data.filters.status === 'published'}>
									{m.published}
								</option>
							</select>
						</label>
						<label class="field">
							<span>{m.contentLanguage}</span>
							<select name="locale">
								<option value="">{m.allLanguages}</option>
								{#each LOCALES as locale (locale)}<option
										value={locale}
										selected={data.filters.locale === locale}
									>
										{localeNames[locale]}
									</option>{/each}
							</select>
						</label>
						<label class="field">
							<span>{m.ageBand}</span>
							<select name="age_band">
								<option value="">{m.allAges}</option>
								{#each AGE_BANDS as band (band)}<option
										value={band}
										selected={data.filters.age_band === band}
									>
										{leagueLabel(band, data.locale)}
									</option>{/each}
							</select>
						</label>
						<label class="field">
							<span>{m.location}</span>
							<select name="location">
								<option value="">{m.allPlaces}</option>
								{#each LOCATIONS as place (place)}<option
										value={place}
										selected={data.filters.location === place}
									>
										{locationLabel(place, data.locale)}
									</option>{/each}
							</select>
						</label>
						<div class="filter-actions">
							<button class="btn small" type="submit">{m.filter}</button>
							<a class="text-link" href={resolve('/studio')}>{m.clearFilters}</a>
						</div>
					</form>
				{/key}
			{/if}
			{#if !data.lessons.length && (filtered || data.page > 1)}
				<p class="empty-state">{m.noResults}</p>
			{:else if !data.lessons.length}<div class="empty-state">
					<div class="icon-disc"><Icon name="workshop" size={28} /></div>
					<h3>{m.noDrafts}</h3>
					<p>{m.noDraftsBody}</p>
					<a class="text-link" href="#new-material">
						{m.newMaterial}<Icon name="plus" size={16} />
					</a>
				</div>{:else}<div class="stack">
					{#each data.lessons as lesson (lesson.id)}<article class="studio-card">
							<div class="studio-card-heading">
								<span class="badge" class:draft={lesson.status === 'draft'}>
									{lesson.status === 'published' ? m.published : m.draft}
								</span><span class="muted small">
									{localeNames[lesson.locale]} · {lesson.age_band}
								</span>
							</div>
							<a
								class="material-title"
								href={resolve('/studio/[lessonId]', { lessonId: lesson.id })}
							>
								<h3>{lesson.title}</h3>
							</a>
							<p>{lesson.description}</p>
							<div class="studio-card-footer">
								<span class="place-label">
									<Icon name={lesson.location} size={16} />{locationLabel(
										lesson.location,
										data.locale
									)}
								</span><a
									class="text-link"
									href={resolve('/studio/[lessonId]', { lessonId: lesson.id })}
								>
									{m.editMaterial}<Icon name="arrow" size={16} />
								</a>
							</div>
							<div class="card-actions">
								<form method="POST" action="?/duplicate" use:enhance>
									<input type="hidden" name="lesson_id" value={lesson.id} /><button
										class="btn secondary small"
									>
										<Icon name="copy" size={15} />{m.duplicateMaterial}
									</button>
								</form>
								{#if lesson.status === 'draft'}<form method="POST" action="?/publish" use:enhance>
										<input type="hidden" name="lesson_id" value={lesson.id} /><button
											class="btn small"
										>
											{m.publish}<Icon name="check" size={15} />
										</button>
									</form>{:else}<a
										class="btn secondary small"
										href={resolve('/learn/[lessonId]', { lessonId: lesson.id })}
									>
										{m.openMaterial}
									</a>{/if}
								<details class="delete-detail">
									<summary>{m.deleteMaterial}</summary>
									<form method="POST" action="?/delete" use:enhance>
										<input type="hidden" name="lesson_id" value={lesson.id} /><label
											class="check-field"
										>
											<input
												type="checkbox"
												required
												checked={confirmId === lesson.id}
												onchange={(event) =>
													(confirmId = event.currentTarget.checked ? lesson.id : '')}
											/><span>{m.confirmRemove}</span>
										</label><button class="btn danger small" disabled={confirmId !== lesson.id}>
											{m.remove}
										</button>
									</form>
								</details>
							</div>
						</article>{/each}
				</div>{/if}
			{#if data.page > 1 || data.hasNext}
				<nav class="pagination" aria-label={m.page}>
					{#if data.page > 1}<a
							class="text-link"
							href={resolve(`/studio?${query}&page=${data.page - 1}`)}
						>
							{m.previousPage}
						</a>{/if}
					<span class="small">{m.page} {data.page}</span>
					{#if data.hasNext}<a
							class="text-link"
							href={resolve(`/studio?${query}&page=${data.page + 1}`)}
						>
							{m.nextPage}
						</a>{/if}
				</nav>
			{/if}
			<p class="source-note spacer-top">{m.draftNote}</p>
		</section>
		<aside class="panel" id="new-material">
			<div class="eyebrow"><Icon name="plus" size={16} />{m.draft}</div>
			<h2 style="margin:13px 0 24px">{m.newMaterial}</h2>
			<LessonForm
				locale={data.locale}
				action="?/create"
				defaults={{
					locale: data.filters.locale || undefined,
					age_band: data.filters.age_band || undefined,
					location: data.filters.location || undefined
				}}
				values={form && 'values' in form ? form.values : undefined}
			/>
		</aside>
	</div>
</div>

<style>
	.studio-links {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.studio-filters {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
		gap: 12px;
		margin-bottom: 24px;
	}
	.filter-actions,
	.pagination {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 16px;
	}
	.pagination {
		justify-content: center;
		margin-top: 24px;
	}
	.studio-layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 430px;
		gap: 32px;
	}
	.studio-layout > aside {
		height: fit-content;
	}
	.studio-card {
		background: var(--paper);
		border: 1px solid var(--line);
		border-radius: 14px;
		padding: 24px;
	}
	.studio-card-heading {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 17px;
	}
	.studio-card-heading .small {
		font-size: 0.67rem;
	}
	.material-title h3 {
		font-family: var(--font-display);
		font-size: 1.6rem;
		font-weight: 400;
		margin-bottom: 11px;
	}
	.material-title:hover {
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.studio-card > p {
		font-size: 0.79rem;
		color: var(--muted);
		line-height: 1.7;
	}
	.studio-card-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20px;
		margin-top: 22px;
		padding-top: 18px;
		border-top: 1px solid var(--line);
	}
	.place-label {
		display: flex;
		align-items: center;
		gap: 7px;
		color: var(--muted);
		font-size: 0.68rem;
	}
	.studio-card-footer .text-link {
		font-size: 0.72rem;
	}
	.card-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 18px;
		margin-top: 18px;
	}
	.delete-detail {
		margin-left: auto;
		font-size: 0.67rem;
		color: var(--muted);
	}
	.delete-detail summary {
		padding: 9px 0;
		cursor: pointer;
	}
	.delete-detail form {
		padding-top: 10px;
	}
	.delete-detail .check-field {
		font-size: 0.68rem;
	}
	#new-material {
		scroll-margin-top: 25px;
	}
	@media (max-width: 1000px) {
		.studio-layout {
			grid-template-columns: 1fr;
		}
		.studio-layout > aside {
			max-width: 700px;
			width: 100%;
		}
	}
	@media (max-width: 600px) {
		.studio-card {
			padding: 21px;
		}
		.studio-card-footer {
			align-items: flex-start;
			flex-direction: column;
			gap: 13px;
		}
	}
</style>
