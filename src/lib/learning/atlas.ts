import { locationKeys, type LocationKey } from '#lib/i18n/index';
import { AGE_BANDS, type AgeBand } from '#lib/types';

export function readAtlasAge(value: string | null): AgeBand {
	return AGE_BANDS.find((band) => band === value) ?? '7-9';
}

export function setAtlasAge(url: Pick<URL, 'href'>, band: AgeBand) {
	const next = new URL(url.href);
	if (band === '7-9') next.searchParams.delete('age');
	else next.searchParams.set('age', band);
	return next;
}

export function readPlace(value: string | null): LocationKey | '' {
	return locationKeys.find((place) => place === value) ?? '';
}

export function nextStation(
	completed: readonly LocationKey[],
	current?: LocationKey
): LocationKey | undefined {
	const start = current ? locationKeys.indexOf(current) + 1 : 0;
	return [...locationKeys.slice(start), ...locationKeys.slice(0, start)].find(
		(station) => !completed.includes(station)
	);
}
