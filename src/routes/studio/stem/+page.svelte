<script lang="ts">
	import { skyText } from '#lib/i18n/sky';
	import { pondText } from '#lib/i18n/pond';
	import StudyIcon from '#lib/components/StudyIcon.svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import { isGrid, trialLabel } from '#lib/learning/grid';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { getMessages, localeNames, locales } from '#lib/i18n/index';
	import { AGE_BANDS } from '#lib/types';
	import Icon from '#lib/components/Icon.svelte';
	import Notice from '#lib/components/Notice.svelte';
	import type { PageProps } from './$types';
	let { data, form }: PageProps = $props();
	let m = $derived(getMessages(data.locale));
	let busy = $state('');
	let band = $derived(data.band);
	function filterPath(age: string, tool: string) {
		const params = new SvelteURLSearchParams();
		if (age) params.set('age_band', age);
		if (tool) params.set('tool', tool);
		return params.size ? (`/studio/stem?${params}` as const) : '/studio/stem';
	}
</script>

<svelte:head><title>{m.stemLibrary} · Laimīgi bērni</title></svelte:head>
<div class="container content-section">
	<div class="page-heading">
		<a class="text-link" href={resolve('/studio')}><Icon name="back" size={16} />{m.studio}</a>
		<h1>{m.stemLibrary}</h1>
		<p>{m.stemIntro}</p>
	</div>
	<Notice {form} locale={data.locale} />
	<nav aria-label={m.contentLanguage}>
		{#each locales as language (language)}
			<a class="btn secondary small" href={`#${language}`} lang={language}>
				{localeNames[language]}
			</a>
		{/each}
	</nav>
	<nav class="bands" aria-label={m.allStemBands}>
		{#each ['', ...AGE_BANDS] as choice (choice)}
			<a
				class="btn small"
				class:secondary={band !== choice}
				aria-current={band === choice ? 'page' : undefined}
				href={resolve(filterPath(choice, data.tool))}
			>
				{choice ? choice.replace('-', '–') : m.allStemBands}
			</a>
		{/each}
	</nav>
	<nav class="bands" aria-label={m.measureTool}>
		{#each [['', m.gridAll], ['grid', m.gridPatterns], ['data', m.chartCollection], ['balance', m.beamTool], ['spinner', m.spinTool], ['flight', pondText(data.locale).flight], ['lanterns', pondText(data.locale).lanterns], ['lift', skyText(data.locale).lift], ['gears', skyText(data.locale).gears]] as [tool, name] (tool)}
			<a
				class="btn small"
				class:secondary={data.tool !== tool}
				aria-current={data.tool === tool ? 'page' : undefined}
				href={resolve(filterPath(band, tool))}
			>
				{name}
			</a>
		{/each}
	</nav>
	{#each locales as language (language)}
		<section id={language} aria-label={localeNames[language]}>
			<h2 lang={language}>{localeNames[language]}</h2>
			<div class="templates">
				{#each data.templates.filter((item) => item.locale === language && (!band || item.age_band === band) && (!data.tool || (data.tool === 'grid' ? isGrid(item.unit) : item.collection === data.tool))) as item (item.age_band + item.collection)}
					{@const key = language + item.age_band + item.collection}
					<article class="panel" data-collection={item.collection}>
						<div class="tags">
							<StudyIcon kind={item.collection} size={54} />
							<span class="badge">{item.age_band.replace('-', '–')}</span>
							<span>{m.lessonSteps} · {item.steps}</span>
						</div>
						{#if item.unit}<span class="new">
								{isGrid(item.unit) ? m.gridName + ' · ' : ''}{trialLabel(item.unit, m)}
							</span>{/if}
						<h3 lang={language}>{item.title}</h3>
						<p lang={language}>{item.description}</p>
						<details>
							<summary>{m.stemMaterials}</summary>
							<p lang={language}>{item.materials}</p>
							<p>{m.stemSteps}</p>
						</details>
						<form
							method="POST"
							use:enhance={() => {
								busy = key;
								return async ({ update }) => {
									try {
										await update();
									} finally {
										busy = '';
									}
								};
							}}
						>
							<input type="hidden" name="collection" value={item.collection} /><input
								type="hidden"
								name="age_band"
								value={item.age_band}
							/>
							<input type="hidden" name="locale" value={language} />
							<button class="btn small" disabled={!!busy}>
								<Icon name="plus" size={16} />{busy === key ? m.saving : m.stemCopy}
							</button>
						</form>
					</article>
				{/each}
			</div>
		</section>
	{/each}
</div>

<style>
	.bands {
		margin-top: 16px;
	}
	.new {
		font-size: 0.77rem;
		font-weight: 650;
		color: var(--forest);
		margin-top: 12px;
	}
	article[data-collection='garden'] {
		background: #f2f6e8;
		border-color: #aec8aa;
	}
	nav,
	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		align-items: center;
	}
	.tags {
		width: 100%;
		font-size: 0.78rem;
		color: var(--forest-2);
	}
	.tags span:last-child {
		margin-left: auto;
	}
	section {
		padding-top: 32px;
		scroll-margin-top: 16px;
	}
	h2 {
		font-size: 2rem;
		margin-bottom: 16px;
	}
	.templates {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 310px), 1fr));
		gap: 18px;
	}
	article {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
		padding: clamp(16px, 2vw, 26px);
	}
	article h3 {
		font: 1.55rem/1.18 var(--font-display);
		margin: 18px 0 8px;
		overflow-wrap: anywhere;
	}
	article p {
		font-size: 0.9rem;
		line-height: 1.6;
		margin: 0 0 14px;
	}
	details {
		margin-bottom: 20px;
		font-size: 0.85rem;
	}
	summary {
		cursor: pointer;
		font-weight: 650;
		color: var(--forest-2);
		padding: 8px 0;
	}
	form {
		margin-top: auto;
	}
	button.btn {
		white-space: normal;
		text-align: left;
		min-height: 44px;
	}
</style>
