<script lang="ts">
	import Companions from '#lib/components/Companions.svelte';
	import type { ChildProfile } from '#lib/types';
	import WorldExplorer from '#lib/components/WorldExplorer.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { atlasText } from '#lib/i18n/atlas';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
	let guest = $state<ChildProfile['avatar']>('compass');
	let t = $derived(atlasText[data.locale]);
</script>

<svelte:head>
	<title>{t.atlas} · Laimīgi bērni</title><meta name="description" content={t.intro} />
</svelte:head>
<div class="world-scene">
	<div class="container world-stage">
		<header class="atlas-heading">
			<div>
				<p class="atlas-overline"><Icon name="compass" size={17} />{t.atlas}</p>
				<h1>{t.heading}</h1>
				<p class="atlas-intro">{t.intro}</p>
			</div>
			<Companions compact locale={data.locale} bind:selected={guest} />
		</header>
		<WorldExplorer avatar={guest} locale={data.locale} />
	</div>
</div>

<style>
	.atlas-heading {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
		margin: 4px 0 18px;
	}
	.atlas-heading h1 {
		font: 600 clamp(2rem, 4.3vw, 4rem)/1.06 var(--font-display);
		max-width: 770px;
		letter-spacing: -0.052em;
	}
	.atlas-intro {
		margin-top: 8px;
		max-width: 65ch;
		color: #cadbd6;
		font-size: clamp(0.9rem, 1.2vw, 1.02rem);
		line-height: 1.55;
	}
	@media (max-width: 760px) {
		.atlas-heading {
			align-items: start;
			flex-direction: column;
			gap: 10px;
			margin: 7px 0 18px;
		}
		.atlas-intro {
			max-width: 52ch;
		}
	}
</style>
