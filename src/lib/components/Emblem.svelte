<script lang="ts">
	import { asset } from '$app/paths';
	let {
		avatar = 'leaf',
		size = 84,
		happy = false,
		lively = false,
		pose = 'idle'
	}: {
		avatar?: string;
		size?: number;
		happy?: boolean;
		lively?: boolean;
		pose?: 'idle' | 'wave' | 'lens';
	} = $props();
	let river = $derived(['otter', 'owl', 'hare'].includes(avatar));
	let sky = $derived(['panda', 'griffin', 'hedgehog'].includes(avatar));
	let sheet = $derived(
		sky
			? pose === 'idle'
				? asset('world/sky-crew.webp')
				: asset('world/sky-actions.webp')
			: pose === 'wave'
				? asset('world/companions-wave.webp')
				: pose === 'lens'
					? asset('world/companions-lens.webp')
					: river
						? asset('world/companions-river.webp')
						: asset('world/companions.webp')
	);
</script>

<span
	class="emblem"
	data-companion={avatar}
	data-pose={pose}
	class:lower={pose === 'idle' ? happy : sky ? pose === 'lens' : river}
	class:happy
	class:lively
	aria-hidden="true"
	style:width={size + 'px'}
	style:--sheet={'url("' + sheet + '")'}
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
	.emblem[data-companion='griffin'],
	.emblem[data-companion='owl'],
	.emblem[data-companion='compass'] {
		--x: 50%;
	}
	.emblem[data-companion='hedgehog'],
	.emblem[data-companion='hare'],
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
	.lower .sprite {
		background-position-y: 100%;
	}
	@media (prefers-reduced-motion: no-preference) {
		.emblem[data-pose='lens'] .sprite {
			animation: inspect 0.68s ease both;
		}
		.emblem[data-pose='wave'] .sprite {
			animation: wave 0.55s ease-in-out 2;
			transform-origin: 50% 90%;
		}
		@keyframes inspect {
			40% {
				transform: translate(5%, -3%) rotate(9deg) scale(1.11);
			}
			100% {
				transform: rotate(3deg);
			}
		}
		@keyframes wave {
			30% {
				transform: rotate(11deg) translateY(-7%);
			}
			73% {
				transform: rotate(-8deg) translateY(-4%);
			}
		}
		.lively:not(.happy) .sprite {
			transform-origin: 50% 92%;
			animation: listen 5s ease-in-out infinite;
		}
		[data-companion='owl'],
		[data-companion='crystal'] {
			--lean: -6deg;
		}
		[data-companion='hare'] {
			--lean: 6deg;
		}
		[data-companion='otter'] {
			--lean: -7deg;
		}
		@keyframes listen {
			0%,
			60%,
			100% {
				transform: none;
			}
			69%,
			82% {
				transform: rotate(var(--lean, 4deg)) translateY(-3%);
			}
			90% {
				transform: rotate(-2deg);
			}
		}
		@keyframes double-hop {
			23%,
			70% {
				transform: translateY(-21%) rotate(5deg);
			}
			46% {
				transform: translateY(0) rotate(-4deg);
			}
		}
		@keyframes soar {
			32% {
				transform: translateY(-22%) rotate(-9deg);
			}
			65% {
				transform: translateY(-14%) rotate(8deg);
			}
		}
		.happy .sprite,
		:global(label:has(input[name='avatar']:checked)) .sprite {
			animation: hop 0.68s cubic-bezier(0.22, 0.7, 0.25, 1);
		}
		.happy:is([data-companion='owl'], [data-companion='griffin'], [data-companion='crystal'])
			.sprite {
			animation-name: soar;
		}
		.happy:is([data-companion='hare'], [data-companion='hedgehog']) .sprite {
			animation-name: double-hop;
		}
		.happy[data-companion='panda'] .sprite {
			animation-name: bank;
		}
		@keyframes bank {
			25% {
				transform: translate(-5%, -8%) rotate(-12deg);
			}
			60% {
				transform: translate(6%, -18%) rotate(9deg);
			}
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
