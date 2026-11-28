<script lang="ts">
	import type { Locale, LocationKey } from '#lib/i18n/index';
	import { AGE_BANDS, type AgeBand } from '#lib/types';
	import FieldRound from './field/FieldRound.svelte';
	let {
		location,
		locale,
		ageBand = '7-9',
		initialRound = 0,
		oncomplete,
		onrestart
	}: {
		location: LocationKey;
		locale: Locale;
		oncomplete: (round: number) => void;
		initialRound?: number;
		onrestart?: () => void;
		ageBand?: AgeBand;
	} = $props();
	let level = $derived(AGE_BANDS.indexOf(ageBand));
</script>

{#key location + level}
	<FieldRound {location} {locale} {level} {initialRound} {oncomplete} {onrestart} />
{/key}
