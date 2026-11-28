<script lang="ts">
	import type { FerryDock } from '#lib/learning/night-ferry';
	let { name, size = 26 }: { name: FerryDock | 'boat' | 'wait' | 'oil'; size?: number } = $props();
</script>

<svg
	aria-hidden="true"
	width={size}
	height={size}
	viewBox="0 0 32 32"
	fill="none"
	stroke-linecap="round"
	stroke-linejoin="round"
>
	{#if name === 'greenhouse'}
		<path d="M3 15 15.9 4 29 15v12H3z" fill="#a9e3d0" stroke="#25695d" stroke-width="1.8" />
		<path
			d="M3 15h26m-21 0 8-11 8 11M9 15v12m14-12v12m-10 0v-9h6v9"
			stroke="#316c61"
			stroke-width="1.6"
		/>
		<path d="M3 27h26" stroke="#825e36" stroke-width="3" />
	{:else if name === 'reed'}
		<path d="M15 28V9m5 18 3-16M11 26 8 13" stroke="#43764d" stroke-width="2" />
		<path d="M15 13V6m8 10 1-7M8 16l-2-7" stroke="#9e682c" stroke-width="4.3" />
		<path d="M15 27q-7-1-11-9 6 2 11 9zm4 0q4-8 10-10-3 8-10 10z" fill="#5b8958" />
	{:else if name === 'heron'}
		<path d="m14 19-1 8m6-9-1 9m-7 1h5m0 0h5" stroke="#977a44" stroke-width="1.8" />
		<path
			d="M3 18q8 1 13-6 2-1 2-5 0-4 5-4l3 3-4 2c-1 4 2 6-1 10-3 5-11 5-18 0Z"
			stroke="#46616e"
			stroke-width="1.3"
			fill="#e7f0e6"
		/>
		<path d="m25 5 6 2-6 1" fill="#d5a052" /><path
			d="M7 18q7-1 11-6"
			stroke="#728b96"
			stroke-width="1.5"
		/><circle cx="23" cy="5.5" r="0.9" fill="#183b49" />
	{:else if name === 'bell'}
		<circle cx="16" cy="6" r="2.5" fill="#b39560" /><path
			d="M6 22c4-2 3-6 4-10 1-7 12-7 13 0s1 9 4 10v2H6z"
			fill="#edbd66"
			stroke="#926833"
			stroke-width="1.8"
		/>
		<path d="M8 21h17m-11 4q2 6 5 0" stroke="#885e34" stroke-width="2" /><path
			d="M12 16q0-5 3-6"
			stroke="#ffe2a5"
			stroke-width="2"
		/>
	{:else if name === 'willow'}
		<path d="M14 27h7m-4-1V12m-1 5-4-5m5 2 5-5" stroke="#85613e" stroke-width="2.8" />
		<path
			d="M3 22C3 13 4 6 12 6c6-7 17-2 17 16l-4-8-1 8-4-12-3 7-3-7-5 12 1-10Z"
			fill="#7aa379"
			stroke="#477c65"
			stroke-width="1.4"
		/>
	{:else if name === 'lighthouse'}
		<path d="M10 27 13 11h7l3 16z" fill="#f5e6c5" stroke="#755e50" stroke-width="1.5" /><path
			d="m12 18 9 2-1-4-7-2z"
			fill="#ad5747"
		/>
		<path d="M12 11h9V6h-9z" fill="#ffd480" stroke="#786743" stroke-width="1.6" /><path
			d="m10 6 6.5-4L23 6z"
			fill="#a65847"
		/><path d="M9 28h15" stroke="#806f56" stroke-width="2.5" />
	{:else if name === 'boat'}
		<path d="M2 20h28l-6 8H9z" fill="#dc925b" stroke="#663c2d" stroke-width="1.3" /><path
			d="M9 21V11h14l3 10"
			fill="#ffe6a0"
			stroke="#835839"
			stroke-width="1.6"
		/><path d="M11 14h4v4h-4zm7 0h4v4h-4z" fill="#457171" />
		<path d="M8 11h16" stroke="#ab6547" stroke-width="2.5" /><path
			d="M18 9V3l8 2-8 3"
			fill="#edb863"
			stroke="#81603d"
			stroke-width="1.2"
		/>
	{:else if name === 'wait'}
		<path
			d="M8 4h16M8 28h16m-13-23c0 6 2 8 5 11-3 3-5 5-5 11m10-22c0 6-2 8-5 11 3 3 5 5 5 11"
			stroke="currentColor"
			stroke-width="2.3"
		/><path d="m12 23 4-5 4 5z" fill="currentColor" />
	{:else}
		<path
			d="M16 3C13 9 6 16 6 22a10 10 0 0 0 20 0c0-6-7-13-10-19Z"
			fill="#edbf72"
			stroke="#845c32"
			stroke-width="1.7"
		/><path d="M10 21q0 4 4 5" stroke="#fff1bc" stroke-width="2" />
	{/if}
</svg>
