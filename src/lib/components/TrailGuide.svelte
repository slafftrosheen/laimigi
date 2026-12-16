<script lang="ts">
	import type { ChildProfile, Locale } from '#lib/types';
	import { companionNames, getMessages } from '#lib/i18n/index';
	import { tips, ask, cheer, type GuideTopic } from '#lib/i18n/guide';
	import Emblem from './Emblem.svelte';
	import Icon from './Icon.svelte';
	import { onDestroy } from 'svelte';
	import { skyText } from '#lib/i18n/sky';
	import { pondText } from '#lib/i18n/pond';
	let {
		avatar = 'compass',
		topic,
		locale,
		contentLocale,
		scene,
		success = false,
		glowing = false,
		thinking = false
	}: {
		avatar?: ChildProfile['avatar'];
		topic: GuideTopic;
		locale: Locale;
		contentLocale: Locale;
		scene: string;
		success?: boolean;
		glowing?: boolean;
		thinking?: boolean;
	} = $props();
	let open = $state(false);
	let waving = $state(false);
	let timer: ReturnType<typeof setTimeout>;
	let ui = $derived(pondText(locale));
	function wave() {
		clearTimeout(timer);
		waving = true;
		timer = setTimeout(() => (waving = false), 1600);
	}
	onDestroy(() => clearTimeout(timer));
	const id = $props.id();
	let name = $derived(getMessages(locale)[companionNames[avatar]]);
</script>

<div class="trail-guide" class:glowing class:success>
	<img alt="" src={scene} draggable="false" />
	<div class="responses">
		<button
			type="button"
			aria-expanded={open}
			aria-controls={id}
			onclick={() => {
				waving = false;
				open = !open;
			}}
		>
			<Emblem
				{avatar}
				size={74}
				lively={!open && !waving && !thinking}
				pose={waving ? 'wave' : open || thinking ? 'lens' : 'idle'}
				happy={success && !waving && !open}
			/>
			<span class="speech" aria-live="polite">
				<Icon name={open ? 'close' : 'spark'} size={17} />{waving
					? avatar === 'panda'
						? skyText(locale).pilot
						: avatar === 'griffin'
							? skyText(locale).breeze
							: avatar === 'hedgehog'
								? skyText(locale).build
								: ui.pals
					: success && !open
						? cheer[locale]
						: ask[locale] + ' · ' + name}
			</span>
		</button>
		<button
			type="button"
			class="high-five"
			title={ui.high}
			aria-label={ui.high}
			onclick={wave}
			class:waving
		>
			<svg width="25" height="25" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
				<ellipse cx="5" cy="13" rx="3" ry="4" /><ellipse cx="12" cy="7" rx="3" ry="4" /><ellipse
					cx="20"
					cy="7"
					rx="3"
					ry="4"
				/><ellipse cx="27" cy="13" rx="3" ry="4" />
				<path d="M7 22Q16 5 25 22Q29 31 18 28Q16 27 14 28Q3 31 7 22" />
			</svg>
		</button>
	</div>
	<div {id} hidden={!open} class="tip" lang={contentLocale}>
		{topic === 'lift' || topic === 'gears'
			? skyText(contentLocale)[topic === 'lift' ? 'liftTip' : 'gearsTip']
			: topic === 'flight' || topic === 'lanterns'
				? pondText(contentLocale)[topic === 'flight' ? 'flightTip' : 'lanternTip']
				: tips[topic][contentLocale]}
	</div>
</div>

<style>
	.trail-guide {
		position: relative;
		isolation: isolate;
		overflow: hidden;
		background: #134257;
		container-type: inline-size;
	}
	img,
	.trail-guide::before {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: -2;
		object-fit: cover;
		object-position: 50% 45%;
	}
	.trail-guide::before {
		content: '';
		z-index: -1;
		background:
			linear-gradient(90deg, #081b38ab, transparent 70%),
			linear-gradient(0deg, #071d4280, transparent 45%);
	}
	button {
		position: relative;
		background: transparent;
		border: 0;
		display: flex;
		gap: 7px;
		align-items: center;
		padding: 11px 16px 4px;
		max-width: 100%;
		color: #153146;
	}
	button:focus-visible {
		outline: 3px solid #fff4bc;
		outline-offset: -4px;
	}
	.responses {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-right: 10px;
	}
	button.high-five {
		padding: 0;
		justify-content: center;
		flex: none;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		border: 2px solid #fff3cb;
		background: #153146;
		color: #ffcf61;
		box-shadow: 0 3px #1623308c;
	}
	.high-five:hover,
	.high-five.waving {
		color: #153146;
		background: #ffcf61;
	}
	.speech {
		display: flex;
		align-items: center;
		gap: 5px;
		border: 2px solid #2d3641;
		border-radius: 18px 18px 18px 4px;
		background: #fff3cb;
		box-shadow: 0 3px #1623308c;
		font: 800 0.85rem/1.2 var(--font-display);
		padding: 9px 13px;
	}
	button:hover .speech,
	.success .speech {
		background: #ffcf61;
	}
	.tip {
		position: relative;
		background: #fff4d8;
		color: #18323d;
		padding: 11px 18px;
		border-bottom: 2px solid #dfb977;
		font: 650 0.94rem/1.44 var(--font-body);
	}
	.glowing::after,
	.success::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: linear-gradient(110deg, transparent 30%, #ffde8659 50%, transparent 70%);
		mix-blend-mode: screen;
		z-index: -1;
	}
	@container (max-width:400px) {
		button {
			padding: 9px 10px 3px;
		}
		button :global(.emblem) {
			max-width: 56px;
		}
		.speech {
			font-size: 0.77rem;
			padding: 8px;
		}
	}
	@container harbour (min-width:721px) {
		.responses {
			justify-content: center;
			padding: 24px 12px 22px;
			background: linear-gradient(transparent, #071f3fb8);
		}
		.responses button:first-child {
			width: 100%;
			flex-direction: column;
			gap: 12px;
			padding: 24px 0 0;
		}
		.responses button :global(.emblem) {
			width: 70% !important;
			max-width: 210px;
		}
		.responses .high-five {
			position: absolute;
			right: 12px;
			top: 12px;
		}
		.speech {
			font-size: 0.98rem;
			padding: 10px 16px;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.high-five.waving {
			animation: tell 0.24s ease-out;
		}
		.speech {
			transition: translate 0.2s;
		}
		button:hover .speech {
			translate: 0 -3px;
		}
		button:active .speech {
			translate: 0 2px;
		}
		.tip:not([hidden]) {
			animation: tell 0.24s ease-out;
		}
		.success::after {
			animation: shine 1.1s ease-out;
		}
		@keyframes shine {
			from {
				transform: translateX(-90%);
			}
			to {
				transform: translateX(90%);
			}
		}
		@keyframes tell {
			from {
				opacity: 0;
				transform: translateY(-5px);
			}
		}
	}
</style>
