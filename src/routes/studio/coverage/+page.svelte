<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatMessage, getMessages, localeNames } from '#lib/i18n/index';
	import Icon from '#lib/components/Icon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let m = $derived(getMessages(data.locale));
</script>

<svelte:head><title>{m.coverage} · Laimīgi bērni</title></svelte:head>
<div class="container content-section">
	<div class="page-heading">
		<a class="text-link" href={resolve('/studio')}><Icon name="back" size={16} />{m.studio}</a>
		<h1>{m.coverage}</h1>
		<p>{m.coverageHint}</p>
	</div>
	<section class="overview">
		<h2><Icon name="library" size={23} />{data.ownOnly ? m.coverageOwn : m.coverageAll}</h2>
		<dl>
			<div>
				<dt>{m.published}</dt>
				<dd>{data.published}</dd>
			</div>
			<div>
				<dt>{m.coverageDrafts}</dt>
				<dd>{data.drafts}</dd>
			</div>
			<div>
				<dt>{m.coverageGaps}</dt>
				<dd>{data.gaps}<small>&nbsp;/ {data.total}</small></dd>
			</div>
		</dl>
	</section>
	<div class="languages">
		{#each data.languages as { locale, groups } (locale)}
			{@const language = localeNames[locale]}
			<section class="panel" aria-label={language}>
				<h2>
					<span class="code" aria-hidden="true">{locale.toUpperCase()}</span><span lang={locale}>
						{language}
					</span>
				</h2>
				<table>
					<caption class="sr-only">{language} · {m.coverage}</caption>
					<thead>
						<tr>
							<th scope="col">{m.ageBand}</th>
							<th scope="col">{m.published}</th>
							<th scope="col">{m.coverageDrafts}</th>
							<th scope="col"><span class="sr-only">{m.createDraft}</span></th>
						</tr>
					</thead>
					<tbody>
						{#each groups as group (group.age_band)}
							{@const age = group.age_band.replace('-', '–')}
							{@const query = `locale=${locale}&age_band=${group.age_band}`}
							{@const start = formatMessage(m.coverageNew, { language, age })}
							<tr>
								<th scope="row">{age}</th>
								<td>
									{#if group.published}
										<a
											class="count published"
											href={resolve(`/studio?${query}&status=published`)}
											aria-label={`${language} · ${age} · ${m.published} (${group.published})`}
										>
											{group.published}
										</a>
									{:else}<span class="gap">0</span>{/if}
								</td>
								<td>
									{#if group.drafts}
										<a
											class="count"
											href={resolve(`/studio?${query}&status=draft`)}
											aria-label={`${language} · ${age} · ${m.draft} (${group.drafts})`}
										>
											{group.drafts}
										</a>
									{:else}<span class="muted">0</span>{/if}
								</td>
								<td>
									<a
										class="add"
										href={resolve(`/studio?${query}#new-material`)}
										aria-label={start}
										title={start}
									>
										<Icon name="plus" size={18} />
									</a>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</section>
		{/each}
	</div>
</div>

<style>
	.overview {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
		border-radius: var(--radius);
		background: var(--forest);
		color: var(--paper);
		padding: 26px 32px;
	}
	h2 {
		display: flex;
		align-items: center;
		gap: 13px;
		font-size: 1.65rem;
	}
	.overview h2 {
		color: inherit;
	}
	dl {
		display: grid;
		grid-template-columns: 1fr 1fr 1.6fr;
		gap: clamp(14px, 3vw, 48px);
		margin: 0;
	}
	dl > div {
		display: flex;
		flex-direction: column-reverse;
		justify-content: flex-end;
	}
	dt {
		font-size: 0.79rem;
		color: #deebe1;
	}
	dd {
		margin: 0 0 4px;
		font: 2rem/1.1 var(--font-display);
	}
	dd small {
		font-size: 1.14rem;
	}
	dl div:last-child dd {
		color: #ffd59c;
	}
	.languages {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 18px;
		margin-top: 24px;
	}
	.panel {
		padding: clamp(16px, 1.8vw, 26px);
	}
	.code,
	.add,
	.count,
	.gap {
		display: inline-grid;
		place-items: center;
		min-width: 40px;
		height: 40px;
		border-radius: 12px;
	}
	.code {
		font: 700 0.8rem/1 var(--font-body, sans-serif);
		background: var(--sage);
		color: var(--forest);
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}
	th,
	td {
		padding: 10px 2px;
		text-align: center;
	}
	th {
		background: transparent;
		letter-spacing: normal;
		text-transform: none;
		color: var(--ink);
	}
	th:first-child {
		text-align: left;
	}
	td:last-child {
		text-align: right;
	}
	thead th {
		font-size: 0.72rem;
		color: var(--forest-2);
		overflow-wrap: anywhere;
		max-width: 110px;
	}
	tbody tr {
		border-top: 1px solid var(--line);
	}
	tbody th,
	td {
		font-size: 0.91rem;
	}
	.count,
	.add {
		font-weight: 700;
		color: var(--forest);
		border: 1px solid var(--line);
	}
	.count {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.published {
		background: var(--sage);
	}
	.gap {
		background: #fff0d9;
		color: #874011;
		font-weight: 650;
	}
	.count:hover,
	.add:hover {
		background: var(--forest);
		color: var(--paper);
	}
	@media (max-width: 1080px) {
		.languages {
			grid-template-columns: 1fr;
		}
		.overview {
			align-items: stretch;
			flex-direction: column;
		}
	}
	@media (max-width: 580px) {
		.overview {
			padding: 20px;
		}
		dl {
			grid-template-columns: 1fr 1fr;
		}
		dl div:last-child {
			grid-column: 1/-1;
		}
		thead th {
			font-size: 0.68rem;
		}
		.panel {
			padding: 14px;
		}
	}
</style>
