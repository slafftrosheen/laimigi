<script lang="ts">
	import { asset } from '$app/paths';
	import { onMount } from 'svelte';
	import { AVATARS, type ChildProfile } from '#lib/types';
	import { companionNames, getMessages, type Locale } from '#lib/i18n/index';
	import Emblem from './Emblem.svelte';
	import Icon from './Icon.svelte';
	let {
		locale,
		compact = false,
		selected = $bindable('compass')
	}: { locale: Locale; compact?: boolean; selected?: ChildProfile['avatar'] } = $props();
	let m = $derived(getMessages(locale));
	let page = $state(0);
	const pages = Math.ceil(AVATARS.length / 3);
	let cheering = $state('');
	let ready = $state(false);
	let timer: ReturnType<typeof setTimeout>;
	const storageKey = 'laimigi:guest-companion';
	onMount(() => {
		try {
			const id = sessionStorage.getItem(storageKey);
			selected = AVATARS.find((value) => value === id) ?? 'compass';
		} catch {
			/* In private browsing the choice may last only for this page. */
		}
		page = Math.floor(AVATARS.indexOf(selected) / 3);
		ready = true;
		return () => clearTimeout(timer);
	});
	function choose(value: ChildProfile['avatar']) {
		selected = value;
		cheering = value;
		clearTimeout(timer);
		timer = setTimeout(() => {
			cheering = '';
		}, 1100);
		try {
			sessionStorage.setItem(storageKey, value);
		} catch {
			/* Keep the current selection even with browser storage disabled. */
		}
	}
</script>

<div class="party" class:compact role="group" aria-label={m.avatar}>
	<button
		class="caption"
		type="button"
		disabled={!ready}
		aria-label={m.switchCompanions}
		title={m.switchCompanions}
		onclick={() => (page = (page + 1) % pages)}
	>
		{m.avatar} <small>{page + 1}/{pages}</small>
		<Icon name="arrow" size={18} />
	</button>
	<div class="lineup">
		{#if !compact}<img class="ledge" alt="" src={asset('world/ledge.webp')} />{/if}
		{#each AVATARS.slice(page * 3, page * 3 + 3) as avatar (avatar)}
			{@const name = m[companionNames[avatar]]}
			<button
				type="button"
				disabled={!ready}
				aria-pressed={selected === avatar}
				aria-label={name}
				onclick={() => choose(avatar)}
			>
				<span class="portrait">
					<Emblem {avatar} size={180} lively={selected === avatar} happy={cheering === avatar} />
				</span>
				<span class="tag">
					{#if selected === avatar}<Icon name="check" size={14} stroke={3} />{/if}{name}
				</span>
			</button>
		{/each}
	</div>
</div>

<style>
	.party {
		width: 100%;
		text-align: center;
		isolation: isolate;
	}
	.caption {
		display: inline-flex;
		align-items: center;
		min-height: 40px;
		gap: 9px;
		font: 800 0.91rem/1.3 var(--font-display);
		color: #fff7d6;
		padding: 6px 15px;
		background: #082c3ce6;
		border-radius: 20px;
		box-shadow: 0 2px 0 #09243255;
	}
	.caption small {
		font-variant-numeric: tabular-nums;
		color: #ffda8a;
	}
	.caption:hover {
		background: #164553;
	}
	.caption:active {
		scale: 0.97;
	}
	.ledge {
		position: absolute;
		width: 119%;
		max-width: none;
		height: 47%;
		object-fit: fill;
		bottom: -10%;
		left: -9.5%;
		pointer-events: none;
		filter: drop-shadow(0 8px 6px #041e3288);
	}
	.lineup {
		position: relative;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		align-items: end;
		gap: 3px;
		margin-top: 13px;
	}
	button {
		background: none;
		border: 0;
		padding: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
		justify-items: center;
		gap: 4px;
		position: relative;
		color: white;
		border-radius: 20px;
	}
	button:focus-visible {
		outline: 3px solid #fff4bc;
	}
	button[aria-pressed='true'] {
		z-index: 1;
	}
	.portrait {
		display: block;
		width: 91%;
		min-width: 0;
		transition: transform 0.28s cubic-bezier(0.15, 0.83, 0.44, 1.42);
		filter: drop-shadow(0 3px 4px #071a2dab);
	}
	[aria-pressed='true'] .portrait {
		transform: translateY(-5%) scale(1.09);
		filter: drop-shadow(0 0 2px #fff3af) drop-shadow(0 5px 6px #29173388);
	}
	.tag {
		font: 800 clamp(0.72rem, 1vw, 0.94rem)/1.3 var(--font-display);
		padding: 5px 8px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 4px;
		border-radius: 16px;
		background: #103344f5;
		box-shadow: 0 3px #081e2f80;
	}
	button[aria-pressed='true'] .tag {
		background: #ffcf61;
		color: #102f3e;
		box-shadow: 0 3px #a55927;
	}
	.compact {
		width: 250px;
		flex-shrink: 0;
	}
	.compact .lineup {
		margin-top: 5px;
	}
	.compact .portrait {
		width: 61px;
	}
	.compact .tag {
		font-size: 0.74rem;
		padding: 3px 7px;
	}
	.compact .caption {
		font-size: 0.82rem;
		background: none;
		box-shadow: none;
		padding: 0;
		color: #ffdc95;
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		button:hover .portrait {
			transform: translateY(-9%) rotate(4deg) scale(1.06);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.lineup button {
			animation: appear 0.38s cubic-bezier(0.15, 0.77, 0.39, 1.26) backwards;
		}
		button:nth-child(2) {
			animation-delay: 0.09s;
		}
		button:nth-child(3) {
			animation-delay: 0.18s;
		}
		@keyframes appear {
			from {
				opacity: 0;
				transform: translateY(14px);
			}
		}
	}
	@media (max-width: 900px) {
		.tag {
			font-size: 0.7rem;
			padding-inline: 5px;
			gap: 2px;
		}
		.caption {
			font-size: 0.82rem;
		}
	}
	@media (max-width: 760px) {
		.compact {
			width: 100%;
			max-width: 290px;
			align-self: center;
		}
		.compact .portrait {
			width: 56px;
		}
		.tag {
			padding: 4px 6px;
		}
	}
</style>
