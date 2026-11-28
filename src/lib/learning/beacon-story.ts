import type { WorldLocation } from '#lib/types';
import { openJournalMarks, type StampStorage } from './journal-marks';

export const BEACON_STATIONS = [
	'observatory',
	'workshop',
	'tree'
] as const satisfies readonly WorldLocation[];
export type BeaconStation = (typeof BEACON_STATIONS)[number];

export function beaconRoute(stamps: readonly WorldLocation[]) {
	const collected = BEACON_STATIONS.filter((station) => stamps.includes(station));
	const next = BEACON_STATIONS.find((station) => !stamps.includes(station));
	return { collected, next, ready: next === undefined };
}

export function openBeaconRecord(heroId?: string | null, storage?: StampStorage | null) {
	const marks = openJournalMarks('river-beacon', ['lit'] as const, heroId, storage);
	return {
		subscribe(run: (lit: boolean) => void) {
			return marks.subscribe((values) => run(values.includes('lit')));
		},
		light(stamps: readonly WorldLocation[]) {
			if (beaconRoute(stamps).ready) marks.mark('lit');
		}
	};
}
