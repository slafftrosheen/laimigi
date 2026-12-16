<script lang="ts">
	import { asset } from '$app/paths';
	let {
		avatar = 'leaf',
		size = 84,
		happy = false
	}: { avatar?: string; size?: number; happy?: boolean } = $props();
</script>

<span
	class="emblem"
	data-companion={avatar}
	class:happy
	aria-hidden="true"
	style:width={size + 'px'}
	style:--sheet={'url("' + asset('world/companions.webp') + '")'}
>
	<span class="sprite"></span>
</span>

<style>
	.emblem {
		display: inline-block;
		vertical-align: middle;
		aspect-ratio: 1;
		flex: none;
		max-width: 100%;
		position: relative;
		pointer-events: none;
		--x: 0%;
	}
	.emblem[data-companion='compass'] {
		--x: 50%;
	}
	.emblem[data-companion='crystal'] {
		--x: 100%;
	}
	.emblem::before {
		content: '';
		position: absolute;
		inset: 85% 13% 0;
		background: #0d243d35;
		border-radius: 50%;
		filter: blur(2px);
	}
	.sprite {
		display: block;
		width: 100%;
		height: 100%;
		position: relative;
		background: var(--sheet) var(--x) 0% / 300% 200% no-repeat;
		filter: drop-shadow(0 2px 0 #0924314a);
	}
	.happy .sprite {
		background-position-y: 100%;
	}
	@media (prefers-reduced-motion: no-preference) {
		.happy .sprite,
		:global(label:has(input[name='avatar']:checked)) .sprite {
			animation: hop 0.62s cubic-bezier(0.22, 0.7, 0.25, 1);
		}
		.happy::after {
			content: '';
			position: absolute;
			inset: 0;
			pointer-events: none;
			background:
				radial-gradient(circle at 13% 17%, #fff4ad 0 2%, transparent 3%),
				radial-gradient(circle at 83% 15%, #ffb93d 0 2%, transparent 3%),
				radial-gradient(circle at 85% 77%, #ffb93d 0 1.5%, transparent 2.5%),
				radial-gradient(circle at 13% 79%, #fff4ad 0 1.5%, transparent 2.5%);
			opacity: 0;
			animation: burst 0.62s cubic-bezier(0.15, 0.55, 0.42, 1) both;
		}
		@keyframes burst {
			0% {
				scale: 1;
				opacity: 0;
			}
			32% {
				opacity: 1;
			}
			100% {
				scale: 1.55;
				opacity: 0;
			}
		}
		@keyframes hop {
			0%,
			100% {
				transform: none;
			}
			38% {
				transform: translateY(-16%) rotate(-7deg);
			}
			72% {
				transform: translateY(-3%) rotate(5deg);
			}
		}
	}
</style>
