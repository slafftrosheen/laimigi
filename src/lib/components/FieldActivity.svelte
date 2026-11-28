<script lang="ts">
	import type { Locale, LocationKey } from '#lib/i18n/index';
	import FieldRound from './field/FieldRound.svelte';
	let {
		location,
		locale,
		ageBand = '7-9',
		oncomplete,
		onrestart
	}: {
		location: LocationKey;
		locale: Locale;
		oncomplete: () => void;
		onrestart?: () => void;
		ageBand?: string;
	} = $props();
	let level = $derived(ageBand === '4-6' ? 0 : ageBand === '10-12' ? 2 : 1);
</script>

{#key location + level}
	<FieldRound {location} {locale} {level} {oncomplete} {onrestart} />
{/key}
