<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { atlasText } from '#lib/i18n/atlas';
	import { readAtlasAge, setAtlasAge } from '#lib/learning/atlas';
	import { AGE_BANDS, type Locale } from '#lib/types';

	let { locale, light = false }: { locale: Locale; light?: boolean } = $props();
	let mounted = $state(false);
	let age = $derived(readAtlasAge(page.url.searchParams.get('age')));
	onMount(() => {
		mounted = true;
	});
	function selectAge(value: string) {
		// This is the current resolved page with its query string updated.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		return goto(setAtlasAge(page.url, readAtlasAge(value)), { replace: true, reset: false });
	}
</script>

<label class:light>
	<span>{atlasText[locale].age}</span>
	<select
		value={age}
		disabled={!mounted}
		onchange={(event) => selectAge(event.currentTarget.value)}
	>
		{#each AGE_BANDS as band (band)}
			<option value={band}>{band.replace('-', '–')}</option>
		{/each}
	</select>
</label>

<style>
	label {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		width: max-content;
		max-width: 100%;
		min-height: 44px;
		padding: 0 12px;
		border: 1px solid #486d73;
		border-radius: 24px;
		background: #152f39;
		color: #f6efde;
		font: 700 0.8rem/1.3 var(--font-body);
	}
	select {
		min-height: 42px;
		appearance: auto;
		font: inherit;
		background: #152f39;
		color: #ffdd9e;
		border: 0;
		cursor: pointer;
	}
	label:focus-within {
		outline: 3px solid #f3bb58;
		outline-offset: 2px;
	}
	.light,
	.light select {
		background: #e5efdf;
		color: #183c32;
	}
	.light {
		border-color: #90ac98;
	}
</style>
