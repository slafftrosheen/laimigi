<script lang="ts">
	let { stage }: { stage: number } = $props();
</script>

<svg viewBox="0 0 70 82" aria-hidden="true">
	<ellipse cx="35" cy="73" rx="24" ry="3.5" fill="#637f563d" />
	{#if stage === 0}
		<path d="M26 58Q21 51 25 36q15 3 20 16 2 9-4 13-8 4-15-7Z" fill="#684b3c" />
		<path d="M26 37q4 16 15 27m-14-25q12 12 15 22" fill="none" stroke="#c9b28c" stroke-width="2" />
	{:else}
		<path d="M35 71Q32 54 36 47" fill="none" stroke="#47623f" stroke-width="3.5" />
		<path d="M34 62Q14 64 12 48q17-3 22 14Z" fill="#7f9a4d" />
		<path d="M35 53q2-15 18-15-1 15-18 15Z" fill="#5c8354" />
		{#if stage >= 2}
			<path d="M35 53q7-22 0-34" fill="none" stroke="#47623f" stroke-width="3.5" />
			<path d="M38 39q-16-1-20-14 14-1 20 14Z" fill="#628948" />
			<path d="M38 32q10-13 21-9-3 12-21 9Z" fill="#8ba758" />
		{/if}
		{#if stage === 3}
			<path d="M35 26Q21 18 30 6q13-3 15 8 1 8-10 12Z" fill="#8fa74c" />
			<path d="M35 26q-3-12-6-14m6 14 7-15" fill="none" stroke="#587a48" stroke-width="2" />
		{:else if stage === 4}
			<g fill="#edb331">
				{#each Array(10).keys() as i (i)}<ellipse
						cx="35"
						cy="10"
						rx="4.5"
						ry="9"
						transform={'rotate(' + i * 36 + ' 35 20)'}
					/>{/each}
			</g>
			<circle cx="35" cy="20" r="8.5" fill="#775035" /><g fill="#be8c49">
				<circle cx="32" cy="18" r="1.3" /><circle cx="38" cy="19" r="1.3" /><circle
					cx="35"
					cy="23"
					r="1.3"
				/>
			</g>
		{/if}
	{/if}
</svg>
