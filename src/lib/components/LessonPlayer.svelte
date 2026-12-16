<script lang="ts">
	import { useWorldLight } from '#lib/learning/world-light.svelte';
	import { lessonTip } from '#lib/i18n/guide';
	import TrailGuide from './TrailGuide.svelte';
	import { gridPattern, trialLabel } from '#lib/learning/grid';
	import { spinPattern } from '#lib/learning/spinner';
	import { pairedReadings } from '#lib/learning/charts';
	import { balancePattern } from '#lib/learning/balance';
	import { enhance } from '$app/forms';
	import { onMount, tick, untrack } from 'svelte';
	import { formatMessage, getMessages, type Locale } from '#lib/i18n/index';
	import { savedBlockIds } from '#lib/learning/presentation';
	import type {
		ChildProfile,
		BlockProgress,
		Lesson,
		LessonProgress,
		StepResult,
		Measurements
	} from '#lib/types';
	import Emblem from './Emblem.svelte';
	import Icon from './Icon.svelte';
	import TrialPad from './TrialPad.svelte';
	import MeasurementChart from './MeasurementChart.svelte';
	let {
		lesson,
		locale,
		heroId = null,
		avatar,
		blockProgress = [],
		measurements = [],
		initialExperiment = null,
		progress,
		form,
		preview = false,
		previewIndex = 0,
		rewardEarned = false
	}: {
		lesson: Lesson;
		locale: Locale;
		heroId?: string | null;
		avatar?: ChildProfile['avatar'];
		blockProgress?: BlockProgress[];
		measurements?: Measurements[];
		initialExperiment?: string | null;
		progress?: LessonProgress;
		form?: {
			error?: unknown;
			message?: unknown;
			block_id?: string;
			hero_id?: string;
			stepResult?: StepResult;
		} | null;
		preview?: boolean;
		previewIndex?: number;
		rewardEarned?: boolean;
	} = $props();
	let m = $derived(getMessages(locale));
	let busy = $state(false);
	// A partial save keeps the live inputs mounted. Only the submitted snapshot
	// becomes the baseline, so a change made during the request stays dirty.
	let savingTrials = $state(false);
	let failedSteps = $state<Record<string, string>>({});
	let localSaves = $state<Record<string, Measurements>>({});
	function latest(id: string) {
		const remote = measurements.find((row) => row.block_id === id);
		const local = localSaves[id];
		return local && local.revision > (remote?.revision ?? 0) ? local : remote;
	}
	let locked = $derived(busy || savingTrials);
	// Native submissions can run immediately. Step navigation needs its click handlers.
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
	let navigationLocked = $derived(!mounted || locked);
	let requestedIndex = $state<number | null>(
		untrack(() => {
			if (preview) return previewIndex;
			if (!initialExperiment || !measurements.some((item) => item.block_id === initialExperiment))
				return null;
			const target = lesson.blocks.findIndex(
				(b) => b.type === 'reflection' && b.id === initialExperiment
			);
			const done = savedBlockIds(blockProgress, lesson, heroId);
			return target >= 0 && lesson.blocks.slice(0, target).every((b) => done.has(b.id))
				? target
				: null;
		})
	);
	let selectedOption = $state('');
	const alreadyRewarded = untrack(() => rewardEarned);
	let stepHeading: HTMLHeadingElement | undefined = $state();
	let resultRows = $derived(
		lesson.blocks.flatMap((b, i) => {
			const entry = latest(b.id);
			if (b.type !== 'reflection' || !entry || !entry.readings.some((v) => v !== null)) return [];
			const pairs = pairedReadings(entry.readings, b.unit, b);
			const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
			const row = (key: 'a' | 'b') =>
				pairs.map((p) => (p[key] === null ? '—' : fmt.format(p[key]))).join(' · ');
			return [
				{
					id: b.id,
					options: b,
					pairs,
					index: i,
					a: row('a'),
					b: row('b'),
					unit: trialLabel(b.unit, m)
				}
			];
		})
	);
	const light = useWorldLight();
	let savedIds = $derived(savedBlockIds(blockProgress, lesson, heroId));
	let firstMissing = $derived(lesson.blocks.findIndex((block) => !savedIds.has(block.id)));
	let frontier = $derived(firstMissing < 0 ? lesson.blocks.length : firstMissing);
	let activeIndex = $derived(
		Math.max(0, Math.min(requestedIndex ?? frontier, lesson.blocks.length - 1))
	);
	let current = $derived(lesson.blocks[activeIndex]);
	let currentSaved = $derived(Boolean(current && savedIds.has(current.id)));
	let allSaved = $derived(savedIds.size === lesson.blocks.length);
	let completed = $derived(
		progress?.status === 'completed' && progress.content_version === lesson.content_version
	);
	let feedback = $derived(
		form?.block_id === current?.id && form?.hero_id === heroId ? form.stepResult : undefined
	);
	let canWrite = $derived(Boolean(heroId) && !preview);
	let justEarned = $derived(
		completed && rewardEarned && !alreadyRewarded && form?.message === 'lesson_completed'
	);
	let stepForm = $state<HTMLFormElement>();
	let pendingMove: number | null = null;
	async function moveTo(index: number) {
		// Moving immediately after an edit should flush the active table before
		// its controls disappear, even on a previously confirmed step.
		const save = stepForm?.querySelector<HTMLButtonElement>('button[name="intent"]:enabled');
		if (canWrite && stepForm && save) {
			if (stepForm.reportValidity()) {
				pendingMove = index;
				stepForm.requestSubmit(save);
			}
			return;
		}
		requestedIndex = index;
		selectedOption = '';
		await tick();
		stepHeading?.focus();
	}
	function label(type: string) {
		return type === 'reading'
			? m.readingBlock
			: type === 'choice'
				? m.choiceBlock
				: m.reflectionBlock;
	}
</script>

<section class="lesson-player" class:preview aria-label={preview ? m.previewLabel : m.lessonSteps}>
	{#if preview}<div class="player-preview-note">
			<Icon name="eye" size={18} /><span>{m.previewHint}</span>
		</div>{/if}
	{#if lesson.blocks.length}
		<div class="player-topline">
			<span>
				{formatMessage(m.stepPosition, { current: activeIndex + 1, total: lesson.blocks.length })}
			</span>
			{#if canWrite}<span>
					<Icon name="check" size={14} />{formatMessage(m.stepsSaved, {
						completed: savedIds.size,
						total: lesson.blocks.length
					})}
				</span>{/if}
		</div>
		{#if canWrite}<progress
				aria-label={m.yourProgress}
				max={lesson.blocks.length}
				value={savedIds.size}
			></progress>{/if}
		<nav class="step-navigation" aria-label={m.lessonSteps}>
			<ol>
				{#each lesson.blocks as block, index (block.id)}
					<li>
						<button
							type="button"
							class:current={index === activeIndex}
							class:saved={canWrite && savedIds.has(block.id)}
							aria-current={index === activeIndex ? 'step' : undefined}
							aria-label={`${m.stepLabel} ${index + 1}: ${label(block.type)}${canWrite && savedIds.has(block.id) ? ` · ${m.progressSaved}` : ''}`}
							disabled={navigationLocked || (!preview && index > frontier)}
							onclick={() => moveTo(index)}
						>
							{#if canWrite && savedIds.has(block.id)}<Icon name="check" size={17} />{:else}<span>
									{index + 1}
								</span>{/if}
						</button>
					</li>
				{/each}
			</ol>
		</nav>
		{#if resultRows.length}
			<details class="player-overview">
				<summary>{m.savedResults} · {resultRows.length}</summary>
				{#each resultRows as row (row.id)}
					<div class="results">
						<strong>{m.stepLabel} {row.index + 1} {row.unit}</strong>
						<span>A · {row.a}</span><span>B · {row.b}</span>
						{#if row.options.unit === 'spinner'}<span>{m.spinChart}</span>{/if}
						<MeasurementChart
							{locale}
							options={row.options}
							unit={row.options.unit}
							pairs={row.pairs}
							language={lesson.locale}
						/>
						<button
							class="text-link"
							type="button"
							disabled={navigationLocked}
							onclick={() => moveTo(row.index)}
						>
							{m.gridOpen}
							{row.index + 1}
						</button>
					</div>
				{/each}
			</details>
		{/if}
		{#if lesson.body}<details class="player-overview">
				<summary>{m.lessonOverview}</summary>
				<div class="prose" lang={lesson.locale}>{lesson.body}</div>
			</details>{/if}
		{#if current}
			{#key current.id}<TrailGuide
					{avatar}
					{locale}
					contentLocale={lesson.locale}
					topic={lessonTip(current)}
					thinking={!!feedback && !feedback.correct && current.type === 'choice' && !currentSaved}
					success={currentSaved}
					scene={light.place(lesson.location)}
				/>{/key}
			<article class="step-content">
				<div class="step-kind">
					<Icon
						name={current.type === 'reading'
							? 'library'
							: current.type === 'choice'
								? 'compass'
								: 'workshop'}
						size={20}
					/>{label(current.type)}
				</div>
				<h2
					bind:this={stepHeading}
					tabindex="-1"
					lang={lesson.locale}
					class:long={current.type !== 'reading' && current.prompt.length > 105}
				>
					{current.type === 'reading'
						? current.title || m.readingBlock
						: current.prompt || label(current.type)}
				</h2>
				{#if current.type === 'reading'}
					<div class="prose reading-body" lang={lesson.locale}>{current.body}</div>
					{#if lesson.age_band === '4-6'}<p class="player-help">
							<Icon name="family" size={17} />{m.readingTogether}
						</p>{/if}
				{:else if current.type === 'reflection'}
					<p class="reflection-hint"><Icon name="leaf" size={22} />{m.reflectionHint}</p>
				{/if}
				<form
					method="POST"
					bind:this={stepForm}
					action={`?/step&hero=${heroId ?? ''}`}
					use:enhance={({ cancel, formData }) => {
						if (!canWrite || locked) {
							cancel();
							return;
						}
						if (formData.get('intent') === 'measure') {
							const block_id = String(formData.get('block_id'));
							const readings = formData
								.getAll('reading')
								.map((value) =>
									value === ''
										? null
										: typeof value === 'string' &&
											  (gridPattern.test(value) ||
													balancePattern.test(value) ||
													spinPattern.test(value))
											? value
											: Number(value)
								);
							const destination = pendingMove;
							pendingMove = null;
							savingTrials = true;
							failedSteps[block_id] = '';
							return async ({ result, update }) => {
								try {
									if (
										result.type === 'success' &&
										result.data?.block_id === block_id &&
										result.data.hero_id === heroId &&
										typeof result.data.revision === 'number'
									) {
										localSaves[block_id] = { block_id, readings, revision: result.data.revision };
									} else {
										failedSteps[block_id] =
											result.type === 'failure' && result.data?.error === 'measurement_conflict'
												? 'conflict'
												: 'error';
										if (result.type === 'redirect') await update();
									}
								} finally {
									savingTrials = false;
								}
								if (destination !== null && !failedSteps[block_id]) {
									await tick();
									await moveTo(destination);
								}
							};
						}
						busy = true;
						requestedIndex = activeIndex;
						return async ({ update }) => {
							try {
								// Refresh the current hero in place. Navigating away from a native
								// action URL would trigger the unsaved-edit guard before the new
								// measurement revision reaches the player.
								await update({ reset: false, navigate: !formData.has('revision') });
							} finally {
								busy = false;
							}
						};
					}}
				>
					<input type="hidden" name="hero_id" value={heroId ?? ''} />
					<input type="hidden" name="block_id" value={current.id} />
					{#each lesson.blocks as b (b.id)}
						{#if b.type === 'reflection' && (b.unit ? b.unit !== 'off' : lesson.location === 'workshop')}
							{@const saved = latest(b.id)}
							{#key [lesson.age_band, b.unit, measurements.find((item) => item.block_id === b.id)?.revision].join('/')}
								<TrialPad
									{avatar}
									{locale}
									language={lesson.locale}
									options={b}
									{saved}
									{savingTrials}
									failed={failedSteps[b.id] ?? ''}
									{busy}
									{canWrite}
									unit={b.unit}
									band={lesson.age_band}
									visible={current.id === b.id}
								/>
							{/key}
						{/if}
					{/each}
					<input type="hidden" name="content_version" value={lesson.content_version} />
					{#if current.type === 'choice'}
						<fieldset class="choice-fieldset" disabled={locked || currentSaved}>
							<legend>{m.chooseAnswer}</legend>
							{#each current.options as option, index (option.id)}
								<label class="choice-option" class:selected={selectedOption === option.id}>
									<input
										type="radio"
										name="option_id"
										value={option.id}
										bind:group={selectedOption}
										required={!preview}
									/>
									<span class="option-number" aria-hidden="true">
										{String.fromCharCode(65 + index)}
									</span><span lang={lesson.locale}>{option.label}</span>
								</label>
							{/each}
						</fieldset>
					{/if}
					<div class="step-feedback" aria-live="polite" aria-atomic="true">
						{#if canWrite && currentSaved}<div class="feedback saved">
								<Icon name="check" size={21} /><span>
									{current.type === 'choice' && feedback?.correct
										? m.correctAnswerFeedback
										: m.stepSaved}
								</span>
							</div>
						{:else if canWrite && feedback && !feedback.correct}<div class="feedback retry">
								<Icon name="compass" size={21} /><span>{m.incorrectAnswer}</span>
							</div>{/if}
					</div>
					{#if canWrite && !currentSaved}<button class="btn" disabled={locked}>
							{busy
								? m.saving
								: current.type === 'reading'
									? m.saveReading
									: current.type === 'choice'
										? m.checkAnswer
										: m.saveReflection}<Icon name="check" size={18} />
						</button>{/if}
				</form>
				<div class="player-navigation actions">
					<button
						type="button"
						class="btn secondary small"
						disabled={navigationLocked || activeIndex === 0}
						onclick={() => moveTo(activeIndex - 1)}
					>
						<Icon name="back" size={16} />{m.previousStep}
					</button>
					{#if activeIndex < lesson.blocks.length - 1}<button
							type="button"
							class="btn gold small"
							disabled={navigationLocked || (!preview && !currentSaved)}
							onclick={() => moveTo(activeIndex + 1)}
						>
							{preview ? m.previewNext : m.nextStep}<Icon name="arrow" size={16} />
						</button>{/if}
				</div>
			</article>
		{/if}
	{:else}
		<TrailGuide
			{avatar}
			{locale}
			contentLocale={lesson.locale}
			topic="reading"
			success={completed}
			scene={light.place(lesson.location)}
		/>
		<div class="legacy-reading">
			<div class="step-kind"><Icon name="library" size={19} />{m.legacyLesson}</div>
			<div class="prose">{lesson.body || m.noContent}</div>
		</div>
	{/if}
	{#if canWrite}
		<div class="lesson-finish" class:finished={completed}>
			{#if avatar}<div class="finish-companion" class:earned={justEarned}>
					<Emblem {avatar} size={70} happy={completed} />
				</div>{:else}<div class="finish-mark">
					<Icon name={completed ? 'check' : 'compass'} size={25} />
				</div>{/if}
			<div class="finish-copy">
				<h3>{completed ? m.completed : allSaved ? m.lessonReady : m.inProgress}</h3>
				<p>{completed ? m.completedBody : allSaved ? m.finishHint : m.completeStepsHint}</p>
				<small>
					{justEarned ? m.rewardJustEarned : rewardEarned ? m.earnedBefore : m.lessonReward}
				</small>
			</div>
			<form
				method="POST"
				action={`?/complete&hero=${heroId ?? ''}`}
				use:enhance={() => {
					busy = true;
					return async ({ update }) => {
						try {
							await update({ reset: false });
						} finally {
							busy = false;
						}
					};
				}}
			>
				<input type="hidden" name="hero_id" value={heroId ?? ''} /><input
					type="hidden"
					name="content_version"
					value={lesson.content_version}
				/>
				<button class="btn" disabled={locked || completed || !allSaved}>
					{completed ? m.completed : busy ? m.saving : m.finishLesson}<Icon
						name="check"
						size={17}
					/>
				</button>
			</form>
		</div>
	{/if}
</section>

<style>
	.finish-companion {
		width: 64px;
		flex: none;
		position: relative;
	}
	.earned::after,
	.earned::before {
		content: '';
		position: absolute;
		top: 15%;
		left: -6%;
		width: 15px;
		aspect-ratio: 1;
		background: #da851b;
		clip-path: polygon(50% 0, 64% 36%, 100% 50%, 64% 64%, 50% 100%, 36% 64%, 0 50%, 36% 36%);
		animation: spark 0.72s ease-out 2;
	}
	.earned::after {
		left: 92%;
		top: 32%;
		animation-delay: 0.18s;
	}
	@keyframes spark {
		0% {
			scale: 0;
		}
		50% {
			scale: 1.3;
			translate: 0 -8px;
		}
		100% {
			scale: 1;
			rotate: 90deg;
		}
	}
	.step-content {
		animation: reveal 0.25s ease-out;
	}
	@keyframes reveal {
		from {
			opacity: 0.5;
			translate: 0 6px;
		}
	}

	.results button {
		justify-self: start;
		border: none;
		background: none;
		cursor: pointer;
		padding: 7px 0;
	}
	progress {
		display: block;
		width: calc(100% - 50px);
		margin: 14px auto 0;
		height: 8px;
		accent-color: var(--forest);
	}
	.results {
		display: grid;
		gap: 4px;
		padding-block: 10px;
		font-size: 0.9rem;
		overflow-wrap: anywhere;
	}
	.lesson-player {
		border: 1px solid #d1c7a2;
		background: #fffae9;
		border-radius: 7px 7px 24px 24px;
		box-shadow:
			inset 0 4px 0 #ede0b9,
			0 10px 30px #5f512409;
		overflow: hidden;
	}
	.player-preview-note {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		background: #e6ebdf;
		padding: 18px 25px;
		font-size: 0.75rem;
		line-height: 1.6;
	}
	.player-preview-note :global(svg) {
		flex: none;
		margin-top: 2px;
	}
	.player-topline {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 12px;
		padding: 26px 32px 0;
		font-size: 0.68rem;
		color: #68745b;
	}
	.player-topline > span:last-child {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.step-navigation {
		padding: 18px 32px 23px;
	}
	.step-navigation ol {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.step-navigation button {
		width: 42px;
		height: 42px;
		border: 1px solid #c8c9ae;
		border-radius: 11px;
		background: #f0ecd9;
		color: #68745b;
		display: grid;
		place-items: center;
		font-size: 0.79rem;
		font-weight: 650;
	}
	.step-navigation button.current {
		background: #234e3e;
		color: #fff2c9;
		border-color: #234e3e;
		box-shadow: 0 0 0 3px #d8caa0;
	}
	.step-navigation button.saved:not(.current) {
		background: #dce5cd;
		border-color: #aaba91;
		color: #3d5f3f;
	}
	.player-overview {
		margin: 0 32px 23px;
		border-block: 1px solid #ded7b9;
		padding: 15px 0;
		font-size: 0.8rem;
	}
	.player-overview summary {
		cursor: pointer;
		font-weight: 650;
	}
	.player-overview .prose {
		margin-top: 17px;
	}
	.step-content {
		padding: 20px 32px 29px;
	}
	.step-kind {
		display: flex;
		align-items: center;
		gap: 8px;
		color: #7c865d;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		font-size: 0.61rem;
		font-weight: 650;
		margin-bottom: 17px;
	}
	.step-content h2 {
		font-size: clamp(1.7rem, 3vw, 2.3rem);
		line-height: 1.25;
		margin-bottom: 24px;
		overflow-wrap: anywhere;
	}
	.step-content h2:focus-visible {
		outline: 2px solid #b7832d;
		outline-offset: 6px;
	}
	.step-content h2.long {
		font-size: clamp(1.15rem, 2vw, 1.5rem);
		line-height: 1.45;
	}
	.reading-body {
		margin-bottom: 25px;
		font-size: 1rem;
	}
	.player-help {
		display: flex;
		gap: 8px;
		align-items: center;
		color: #6b7a60;
		font-size: 0.75rem;
		margin-bottom: 20px;
	}
	.reflection-hint {
		display: flex;
		gap: 13px;
		color: #6c775b;
		background: #f1efd9;
		padding: 20px;
		border-radius: 12px;
		margin-bottom: 24px;
		font-size: 0.85rem;
	}
	.reflection-hint :global(svg) {
		flex: none;
		margin-top: 2px;
	}
	.choice-fieldset {
		border: 0;
		padding: 0;
		margin: 0;
		min-width: 0;
	}
	.choice-fieldset legend {
		font-size: 0.78rem;
		color: #6a775a;
		margin-bottom: 15px;
	}
	.choice-option {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 17px 15px;
		border: 1px solid #d5d2b8;
		border-radius: 11px;
		background: #fffdf3;
		margin-bottom: 11px;
		cursor: pointer;
		font-size: 0.91rem;
		line-height: 1.5;
	}
	.choice-option.selected {
		border-color: #17515a;
		background: #fff3cc;
		box-shadow: 0 2px 0 #17515a;
	}
	.choice-option:focus-within {
		outline: 3px solid #166375;
		outline-offset: 3px;
	}
	.choice-option.selected .option-number {
		background: #164450;
		color: #ffdd85;
	}
	@media (prefers-reduced-motion: no-preference) {
		.choice-option {
			transition:
				background 0.16s,
				box-shadow 0.16s;
		}
		.choice-option.selected .option-number,
		.step-navigation button.current,
		.feedback.saved :global(svg) {
			animation: stamp 0.34s cubic-bezier(0.15, 0.65, 0.38, 1.55);
		}
		@keyframes stamp {
			from {
				transform: rotate(-11deg) scale(0.8);
			}
		}
	}
	.choice-option input {
		flex: none;
		width: 17px;
		height: 17px;
		accent-color: var(--forest);
		margin: 0;
	}
	.choice-option > span:last-child {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.option-number {
		flex: none;
		width: 28px;
		height: 28px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		color: #164450;
		background: #f0e9ce;
		font: 800 0.81rem/1 var(--font-display);
	}
	.choice-fieldset:disabled .choice-option {
		cursor: default;
	}
	.feedback {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		padding: 15px 17px;
		border-radius: 10px;
		font-size: 0.82rem;
		line-height: 1.6;
		margin: 17px 0;
	}
	.feedback :global(svg) {
		flex: none;
		margin-top: 2px;
	}
	.feedback.saved {
		background: #e2ebd1;
		color: #35573c;
	}
	.feedback.retry {
		background: #f2e7c5;
		color: #735b30;
	}
	.player-navigation {
		justify-content: space-between;
		margin-top: 27px;
		padding-top: 23px;
		border-top: 1px solid #dfd8b9;
	}
	.legacy-reading {
		padding: 35px;
	}
	.lesson-finish {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 16px;
		padding: 26px 32px;
		background: #eee8d1;
		border-top: 1px solid #d8d1b2;
	}
	.lesson-finish.finished {
		background: #e2e9d3;
	}
	.finish-mark {
		flex: none;
		width: 49px;
		height: 54px;
		display: grid;
		place-items: center;
		background: #d7dbc0;
		color: #5c7050;
		border-radius: 15px 15px 22px 22px;
	}
	.finish-copy {
		flex: 1;
		min-width: 160px;
	}
	.finish-copy h3 {
		font-family: var(--font-display);
		font-size: 1.4rem;
		font-weight: 400;
		margin-bottom: 7px;
	}
	.finish-copy p {
		font-size: 0.76rem;
		color: #667257;
	}
	.finish-copy small {
		display: block;
		font-size: 0.68rem;
		margin-top: 8px;
		color: #657357;
	}
	.lesson-finish form {
		width: 100%;
		margin-top: 5px;
	}
	@media (max-width: 600px) {
		.player-topline {
			padding: 23px 21px 0;
		}
		.step-navigation {
			padding: 16px 21px 20px;
		}
		.step-navigation ol {
			gap: 8px;
		}
		.step-navigation button {
			width: 39px;
			height: 39px;
		}
		.step-content {
			padding: 5px 21px 24px;
		}
		.player-overview {
			margin-inline: 21px;
		}
		.legacy-reading {
			padding: 26px 21px;
		}
		.lesson-finish {
			padding: 23px 21px;
		}
		.choice-option {
			padding: 16px 12px;
			gap: 10px;
		}
		.player-navigation {
			align-items: stretch;
		}
		.player-navigation .btn {
			flex: 1;
		}
		.lesson-finish .btn {
			width: 100%;
		}
	}
</style>
