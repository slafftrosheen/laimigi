<script lang="ts">
	import { resolve } from '$app/paths';
	import { getMessages } from '#lib/i18n/index';
	import Emblem from '#lib/components/Emblem.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { activityWindow } from '#lib/learning/report';
	import ExperimentBook from '#lib/components/ExperimentBook.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
	let m = $derived(getMessages(data.locale));
	let hero = $derived(data.hero);
	let report = $derived(data.report);
	let size = $state<7 | 28>(7);
	let kind = $state<'all' | 'reading' | 'reflection' | 'choice'>('all');
	let view = $derived(activityWindow(report.days, size, kind));
	let chosen = $state('');
	let selected = $derived(
		view.visible.find((d) => d.date === chosen) ??
			view.visible.findLast((d) => d.count > 0) ??
			view.visible[size - 1]
	);
	let date = $derived(
		new Intl.DateTimeFormat(data.locale, { month: 'short', day: 'numeric', timeZone: 'UTC' })
	);
	let kinds = $derived([
		[m.readingBlock, report.kinds.reading],
		[m.choiceBlock, report.kinds.choice],
		[m.reflectionBlock, report.kinds.reflection]
	] as const);
	let segments = $derived([
		[m.completedLessons, report.completed],
		[m.reportStarted, report.started],
		[m.reportNew, report.total - report.completed - report.started]
	] as const);
</script>

<svelte:head><title>{m.report} · Laimīgi bērni</title></svelte:head>
<div class="container content-section dashboard">
	<a
		class="text-link"
		href={data.childMode ? resolve('/play/[heroId]', { heroId: hero.id }) : resolve('/family')}
	>
		<Icon name="back" size={16} />{data.childMode ? m.worldTitle : m.family}
	</a>
	<div class="heading">
		<Emblem avatar={hero.avatar} size={66} />
		<div>
			<div class="eyebrow">{hero.nickname}</div>
			<h1>{m.report}</h1>
		</div>
	</div>
	<p>{m.reportNote}</p>
	<section class="panel activity">
		<div class="title">
			<h2>{m.reportActivity}</h2>
			<div class="switch">
				{#each [7, 28] as n (n)}<button
						type="button"
						aria-pressed={size === n}
						onclick={() => {
							size = n === 7 ? 7 : 28;
							chosen = '';
						}}
					>
						{n === 7 ? m.report7 : m.report28}
					</button>{/each}
			</div>
		</div>
		<label class="filter-kind">
			{m.bookActivity}
			<select bind:value={kind} onchange={() => (chosen = '')}>
				<option value="all">{m.bookAllSteps}</option>
				<option value="reading">{m.readingBlock}</option>
				<option value="choice">{m.choiceBlock}</option>
				<option value="reflection">{m.reflectionBlock}</option>
			</select>
		</label>
		<p class="range">
			{date.format(new Date(view.visible[0].date))} – {date.format(
				new Date(view.visible[size - 1].date)
			)}
		</p>
		<dl>
			<div>
				<dt>{m.reportTotal}</dt>
				<dd>{view.total}</dd>
			</div>
			<div>
				<dt>{m.reportPrevious}</dt>
				<dd>{view.previous}</dd>
			</div>
			<div>
				<dt>{m.reportDays}</dt>
				<dd>{view.active} / {size}</dd>
			</div>
		</dl>
		<div class="plot" class:extended={size === 28}>
			{#each view.visible as d (d.date)}
				<button
					type="button"
					class="day"
					aria-pressed={selected.date === d.date}
					aria-label={date.format(new Date(d.date)) + ' · ' + d.count}
					onclick={() => (chosen = d.date)}
				>
					<strong>{d.count}</strong>
					<span class="bar" style:height={(d.count / view.max) * 65 + 'px'}></span>
					<time datetime={d.date}>{d.date.slice(-2)}</time>
				</button>
			{/each}
		</div>
		<p>{m.reportSelect}</p>
		<div class="detail" aria-live="polite">
			<strong>
				{date.format(new Date(selected.date))}{selected.date === report.days[55].date
					? ' · ' + m.reportToday
					: ''}
			</strong>
			{#each Object.entries(selected.lessons) as [id, count] (id)}
				<a href={resolve(`/learn/[lessonId]?hero=${hero.id}`, { lessonId: id })}>
					<span lang={hero.locale}>{report.titles[id]}</span><b>{count}</b>
				</a>
			{:else}<p>{view.total ? m.reportNone : m.reportEmpty}</p>{/each}
		</div>
	</section>
	<div class="split">
		<section class="panel">
			<h2>{m.reportLessons}</h2>
			<div class="status-strip" aria-hidden="true">
				{#each segments as [key, n] (key)}<i style:flex={n}></i>{/each}
			</div>
			{#each segments as [key, n] (key)}
				<div class="item status-label"><span>{key}</span><b>{n}</b></div>
			{/each}
		</section>
		<section class="panel">
			<h2>{m.reportKinds}</h2>
			{#each kinds as [label, k] (label)}
				<div class="item"><span>{label}</span><b>{k.done} / {k.total}</b></div>
				<div class="track">
					<i style:width={k.total ? (k.done / k.total) * 100 + '%' : '0%'}></i>
				</div>
			{/each}
		</section>
	</div>
	<ExperimentBook
		locale={data.locale}
		language={hero.locale}
		heroId={hero.id}
		entries={data.notebook}
	/>
	{#if report.pending.length}
		<section class="panel">
			<h2>{m.reportOpen}</h2>
			{#each report.pending as row (row.id)}
				<a
					class="pending"
					href={resolve(`/learn/[lessonId]?hero=${hero.id}`, { lessonId: row.id })}
				>
					<span lang={hero.locale}>{row.title}</span><b>
						{row.total ? row.done + ' / ' + row.total : m.reportStarted} →
					</b>
				</a>
			{/each}
		</section>
	{/if}
</div>

<style>
	.filter-kind {
		display: flex;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
		font-size: 0.88rem;
		margin-top: 16px;
	}
	.filter-kind select {
		padding: 9px 12px;
		max-width: 100%;
		border-radius: 8px;
		color: var(--forest);
		background: #fff;
		border: 1px solid var(--line);
		font: inherit;
	}
	.dashboard {
		max-width: 980px;
		padding-block: 32px 70px;
		overflow-wrap: anywhere;
	}
	.heading,
	.title,
	.switch,
	.item,
	.detail a,
	.pending {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.heading {
		margin: 20px 0 12px;
	}
	h1,
	h2,
	p,
	dd {
		margin: 0;
	}
	h1 {
		font-size: clamp(1.6rem, 4vw, 2.4rem);
	}
	h2 {
		font-size: 1.26rem;
	}
	p {
		font-size: 0.87rem;
		line-height: 1.5;
		color: var(--muted);
	}
	.panel {
		padding: clamp(14px, 3vw, 26px);
		border: 1px solid var(--line);
		border-radius: 20px;
		background: #fffef9;
		min-width: 0;
		margin-top: 18px;
	}
	.title,
	.item,
	.detail a,
	.pending {
		justify-content: space-between;
	}
	.title {
		flex-wrap: wrap;
	}
	.switch {
		gap: 4px;
		padding: 4px;
		border-radius: 12px;
		background: #e9efe5;
	}
	button {
		color: var(--forest);
		background: transparent;
		cursor: pointer;
		border: none;
		font: inherit;
		border-radius: 8px;
		font-size: 0.86rem;
	}
	.switch button {
		padding: 9px 14px;
		font-weight: 650;
	}
	.switch button[aria-pressed='true'] {
		color: white;
		background: #235c4c;
	}
	dl,
	.split,
	.plot {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 14px;
	}
	dl {
		margin: 22px 0;
		align-items: end;
	}
	dt {
		font-size: 0.83rem;
		color: var(--muted);
		line-height: 1.35;
	}
	dd {
		color: var(--forest);
		font: 700 1.65rem var(--font-display);
	}
	.plot {
		grid-template-columns: repeat(7, minmax(0, 1fr));
		gap: 4px;
		margin-bottom: 12px;
	}
	.extended {
		grid-template-columns: repeat(28, minmax(0, 1fr));
	}
	.day {
		padding: 6px 0;
		display: grid;
		justify-items: center;
		align-content: end;
		min-height: 120px;
		gap: 4px;
		background: #f4f6ee;
		font-size: 0.77rem;
	}
	.day:hover {
		background: #e8eedc;
	}
	.day[aria-pressed='true'] {
		background: #ffedc1;
		box-shadow: inset 0 0 0 1px #bc8324;
	}
	.bar {
		background: #338269;
		width: 64%;
		max-width: 34px;
		border-radius: 5px 5px 0 0;
	}
	.detail {
		margin-top: 14px;
		background: #edf3e6;
		padding: 14px;
		border-radius: 12px;
		font-size: 0.9rem;
	}
	.detail p,
	.detail a {
		margin-top: 6px;
	}
	.detail a,
	.pending {
		color: var(--forest);
		text-decoration: underline;
		text-underline-offset: 3px;
		min-height: 38px;
	}
	.split {
		grid-template-columns: 1fr 1fr;
	}
	.status-strip,
	.track {
		display: flex;
		overflow: hidden;
		border-radius: 8px;
		background: #e2e9dd;
	}
	.status-strip {
		height: 20px;
		margin: 18px 0;
	}
	.track {
		height: 8px;
		margin-top: 5px;
	}
	i {
		background: #28745c;
	}
	.range {
		margin-top: 12px;
		font-weight: 650;
	}
	.status-label span::before {
		content: '';
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		margin-right: 8px;
		background: #28745c;
	}
	.status-label:nth-of-type(3) span::before,
	.status-strip i:nth-child(2) {
		background: #d6902a;
	}
	.status-label:last-child span::before,
	.status-strip i:last-child {
		background: #dce5d8;
	}
	.item {
		margin-top: 12px;
		font-size: 0.9rem;
	}
	.item b,
	.pending b {
		white-space: nowrap;
	}
	.pending {
		border-top: 1px solid var(--line);
		padding-block: 10px;
		margin-top: 10px;
	}
	@media (max-width: 890px) {
		.extended {
			grid-template-columns: repeat(14, minmax(0, 1fr));
		}
	}
	@media (max-width: 590px) {
		.extended {
			grid-template-columns: repeat(7, minmax(0, 1fr));
		}
		.split {
			grid-template-columns: 1fr;
			gap: 0;
		}
		dt {
			font-size: 0.76rem;
		}
		dl {
			gap: 7px;
		}
		.extended .day {
			min-height: 112px;
		}
	}
</style>
