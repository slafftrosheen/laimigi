import { locationKeys, type LocationKey } from '#lib/i18n/index';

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
