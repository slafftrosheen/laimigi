<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { formatMessage } from '#lib/i18n/index';
	import { surveyText } from '#lib/i18n/river-survey';
	import {
		checkSurvey,
		riverSurvey,
		surveyRounds,
		surveySites,
		type SurveyRound,
		type SurveySite
	} from '#lib/learning/river-survey';
	import type { AgeBand, Locale } from '#lib/types';
	import Icon from './Icon.svelte';

	let {
		locale,
		ageBand,
		filed,
		onfile,
		ondone
	}: {
		locale: Locale;
		ageBand: AgeBand;
		filed: readonly SurveyRound[];
		onfile: (round: SurveyRound) => void;
		ondone: () => void;
	} = $props();

	const id = $props.id();
	let round = $state(untrack(() => surveyRounds.find((key) => !filed.includes(key)) ?? 0));
	let site = $state<SurveySite | null>(null);
	let evidence = $state<number[]>([]);
	let verdict = $state<ReturnType<typeof checkSurvey> | null>(null);
	let heading: HTMLHeadingElement;
	let resultHeading = $state<HTMLHeadingElement>();
	let t = $derived(surveyText[locale]);
	let survey = $derived(riverSurvey(ageBand, round));
	let next = $derived(
		surveyRounds.find((key) => key > round && !filed.includes(key)) ??
			surveyRounds.find((key) => !filed.includes(key))
	);
	let explanation = $derived.by(() => {
		if (!site || verdict !== 'correct') return '';
		const location = t.sites[site];
		if (survey.type === 'count') {
			return formatMessage(t.explainCount, { site: location, count: survey.sites[site][0] });
		}
		if (survey.type === 'change') {
			const [first, last] = survey.sites[site];
			return formatMessage(t.explainChange, { site: location, first, last });
		}
		const [first, last] = [...evidence].sort((a, b) => a - b);
		return formatMessage(t.explainEvidence, {
			site: location,
			firstVisit: first + 1,
			lastVisit: last + 1,
			first: survey.sites[site][first].count,
			last: survey.sites[site][last].count
		});
	});

	async function goTo(key: SurveyRound) {
		round = key;
		site = null;
		evidence = [];
		verdict = null;
		await tick();
		heading?.focus();
	}

	function selectSite(key: SurveySite) {
		site = key;
		evidence = [];
		verdict = null;
	}

	function toggleEvidence(index: number) {
		evidence = evidence.includes(index)
			? evidence.filter((record) => record !== index)
			: [...evidence, index];
		verdict = null;
	}

	async function check() {
		verdict = checkSurvey(survey, site, evidence);
		if (verdict === 'correct') {
			onfile(round);
			await tick();
			resultHeading?.focus();
		}
	}
</script>

<section class="survey" aria-labelledby={id} data-survey-round={round}>
	<div class="cases" role="group" aria-label={t.title}>
		{#each surveyRounds as key (key)}
			<button
				type="button"
				aria-current={round === key ? 'step' : undefined}
				onclick={() => void goTo(key)}
			>
				{formatMessage(t.case, { number: key + 1 })}
				{#if filed.includes(key)}<Icon name="check" size={16} /><span class="sr-only">
						{t.filed}
					</span>{/if}
			</button>
		{/each}
	</div>

	<h2 {id} tabindex="-1" bind:this={heading}>
		<Icon name={survey.animal} size={29} />{t.animals[survey.animal]}
	</h2>
	<p class="brief">
		{survey.type === 'count'
			? formatMessage(t.instructions.count, { count: survey.target })
			: t.instructions[survey.goal]}
	</p>
	{#if survey.type === 'change'}<p class="note">{t.compare}</p>{/if}
	{#if survey.type === 'evidence'}<p class="note">{t.pickEvidence}</p>{/if}

	<fieldset class="sites" disabled={verdict === 'correct'} aria-labelledby={id}>
		{#each surveySites as key (key)}
			<div class="site" class:selected={site === key} data-survey-site={key}>
				<label class="site-name">
					<input type="radio" name={id} checked={site === key} onchange={() => selectSite(key)} />
					{t.sites[key]}
				</label>
				{#if survey.type === 'count'}
					<div class="tally" aria-label={String(survey.sites[key][0])} role="img">
						{#each Array.from({ length: survey.sites[key][0] }, (_, index) => index) as index (index)}
							<Icon name={survey.animal} size={21} />
						{/each}
					</div>
				{:else if survey.type === 'change'}
					<dl>
						{#each survey.sites[key] as count, index (index)}
							<div class="reading">
								<dt>{formatMessage(t.visit, { number: index + 1 })}</dt>
								<dd>{count}</dd>
							</div>
						{/each}
					</dl>
				{:else}
					<fieldset class="evidence">
						<legend class="sr-only">{formatMessage(t.evidence, { site: t.sites[key] })}</legend>
						{#each survey.sites[key] as entry, index (index)}
							{@const visit = formatMessage(t.visit, { number: index + 1 })}
							{@const duration = formatMessage(t.duration, { count: entry.minutes })}
							{#if site === key}
								<label class="reading record">
									<input
										type="checkbox"
										checked={evidence.includes(index)}
										disabled={evidence.length === 2 && !evidence.includes(index)}
										onchange={() => toggleEvidence(index)}
									/>
									<span>{visit} <small>{duration}</small></span>
									<strong>{entry.count}</strong>
								</label>
							{:else}
								<div class="reading">
									<span>{visit} <small>{duration}</small></span>
									<strong>{entry.count}</strong>
								</div>
							{/if}
						{/each}
					</fieldset>
				{/if}
			</div>
		{/each}
	</fieldset>

	{#if verdict === 'correct'}
		<div class="result">
			<h3 tabindex="-1" bind:this={resultHeading}><Icon name="check" size={21} />{t.success}</h3>
			<p>{explanation}</p>
			<button
				type="button"
				class="action"
				onclick={() => (next === undefined ? ondone() : goTo(next))}
			>
				{next === undefined ? t.done : t.next}<Icon name="arrow" size={18} />
			</button>
		</div>
	{:else}
		<div class="actions">
			<button type="button" class="action" onclick={check}>
				{t.check}<Icon name="check" size={18} />
			</button>
			<p role="status">{verdict ? t.feedback[verdict] : ''}</p>
		</div>
	{/if}
</section>

<style>
	.survey {
		color: var(--play-ink);
		font-family: var(--font-play-body);
	}
	.cases {
		display: flex;
		gap: 6px;
		flex-wrap: wrap;
		margin-bottom: 14px;
	}
	button {
		display: inline-flex;
		justify-content: center;
		align-items: center;
		gap: 6px;
		min-height: 44px;
		padding: 6px 12px;
		border: 1px solid #9eaaba;
		border-radius: 12px;
		background: #fffdf6;
		color: var(--play-ink);
		font: inherit;
		font-size: 0.875rem;
		cursor: pointer;
	}
	button[aria-current] {
		background: #d3e6f4;
		border-color: var(--play-ink);
	}
	h2,
	h3 {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 0;
		font-family: var(--font-play-display);
		font-weight: 800;
		line-height: 1.15;
	}
	h2 {
		font-size: clamp(1.65rem, 3.8vw, 2.45rem);
	}
	p {
		margin: 5px 0 0;
		font-size: 0.9rem;
		line-height: 1.45;
	}
	.brief {
		font-weight: 600;
	}
	.note {
		color: var(--play-muted);
	}
	fieldset {
		min-inline-size: 0;
		border: 0;
		padding: 0;
	}
	.sites {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
		margin: 15px 0 10px;
	}
	.site {
		min-width: 0;
		border: 1px solid #bac2c8;
		border-radius: 13px;
		background: #fffdf6;
		padding: 4px 8px 8px;
	}
	.site.selected {
		background: #e8f1f8;
		border-color: var(--play-ink);
	}
	.site-name,
	.reading {
		display: flex;
		align-items: center;
		gap: 7px;
	}
	.site-name {
		min-height: 44px;
		font-weight: 700;
		line-height: 1.2;
		cursor: pointer;
	}
	.survey input {
		flex: 0 0 auto;
		accent-color: var(--play-ink);
		inline-size: 18px;
		block-size: 18px;
		margin: 0;
	}
	.tally {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 4px;
		min-height: 32px;
		padding: 0 4px;
	}
	dl,
	.evidence {
		display: grid;
		gap: 4px;
		margin: 0;
	}
	.reading {
		justify-content: space-between;
		min-height: 39px;
		padding: 4px 7px;
		border-radius: 8px;
		background: #f0eadc;
		font-size: 0.82rem;
		line-height: 1.2;
	}
	.reading small {
		display: block;
		color: var(--play-muted);
		margin-top: 2px;
	}
	.record {
		justify-content: start;
		min-height: 44px;
		cursor: pointer;
	}
	.record strong {
		margin-inline-start: auto;
	}
	.reading dd,
	.reading strong {
		margin-block: 0;
		font-size: 1.1rem;
		font-weight: 800;
	}
	.reading dd {
		margin-inline-start: 0;
	}
	.record:has(:checked) {
		background: #d8ebde;
	}
	.actions {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 5px 12px;
	}
	.actions p {
		margin: 0;
	}
	.action {
		background: var(--play-ink);
		color: #fff;
		border-color: var(--play-ink);
	}
	.result {
		border-radius: 12px;
		padding: 10px 12px;
		background: #d8ebde;
	}
	.result .action {
		margin-top: 10px;
	}
	.survey :focus-visible {
		outline: 3px solid var(--play-ink);
		outline-offset: 3px;
	}
	@media (max-width: 550px) {
		.sites {
			grid-template-columns: 1fr;
		}
		dl {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.evidence {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.evidence .reading {
			flex-direction: column;
			justify-content: center;
			text-align: center;
			gap: 3px;
			padding-inline: 3px;
		}
		.evidence .reading strong {
			margin-inline-start: 0;
		}
	}
</style>
