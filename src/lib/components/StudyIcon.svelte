<script lang="ts">
	import { asset } from '$app/paths';
	let { kind, size = 48 }: { kind: string; size?: number } = $props();
	const slots: Record<string, number> = {
		classic: 0,
		lab: 1,
		field: 2,
		garden: 3,
		data: 4,
		balance: 5,
		spinner: 6,
		book: 7,
		count: 1,
		tiles: 3,
		fence: 3,
		s: 0,
		cm: 4,
		ml: 2
	};
	let slot = $derived(slots[kind] ?? 7);
	let sky = $derived(kind === 'lift' || kind === 'gears');
	let pond = $derived(kind === 'flight' || kind === 'lanterns');
</script>

<span
	aria-hidden="true"
	class="study-icon"
	style:width={size + 'px'}
	style:background-image={'url("' +
		(sky
			? asset('world/sky-medals.webp')
			: pond
				? asset('world/firefly-pond.webp')
				: asset('world/studies.webp')) +
		'")'}
	style:background-position={sky
		? kind === 'lift'
			? '100% 0%'
			: '0% 100%'
		: pond
			? kind === 'flight'
				? '9% 67%'
				: '85% 35%'
			: ((slot % 4) * 100) / 3 + '% ' + (slot >= 4 ? '100%' : '0%')}
	style:background-size={sky ? '300% 200%' : pond ? '320% auto' : undefined}
></span>

<style>
	.study-icon {
		display: inline-block;
		flex: none;
		aspect-ratio: 1;
		border-radius: 26%;
		background-size: 400% 200%;
		box-shadow: 0 2px 0 #09263322;
		vertical-align: middle;
		transition:
			rotate 0.2s,
			translate 0.2s;
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:global(article:hover) .study-icon {
			rotate: -6deg;
			translate: 0 -2px;
		}
	}
</style>
