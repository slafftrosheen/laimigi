import { asset } from '$app/paths';
import { onMount } from 'svelte';
import type { WorldLocation } from '#lib/types';

// Read the tab preference after hydration. The server always starts in daylight.
const storageKey = 'laimigi:night-map';
let night = $state(false);
let restored = false;
export function useWorldLight() {
	onMount(() => {
		if (restored) return;
		restored = true;
		try {
			night = sessionStorage.getItem(storageKey) === 'true';
		} catch {
			/* Storage is optional. */
		}
	});
	return {
		get night() {
			return night;
		},
		change(value: boolean) {
			night = value;
			try {
				sessionStorage.setItem(storageKey, String(value));
			} catch {
				/* Keep the in-memory choice. */
			}
		},
		place(location: WorldLocation) {
			return night
				? asset(`world/places/${location}-night.webp`)
				: asset(`world/places/${location}.webp`);
		}
	};
}
