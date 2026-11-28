import type { WorldLocation } from '#lib/types';
import { type StampStorage } from './journal-marks';
import { openQuestRecord, questRoute, quests } from './quests';

export const BEACON_STATIONS = quests.beacon.stations;
export type BeaconStation = (typeof BEACON_STATIONS)[number];

export function beaconRoute(stamps: readonly WorldLocation[]) {
	return questRoute('beacon', stamps);
}

export function openBeaconRecord(heroId?: string | null, storage?: StampStorage | null) {
	const record = openQuestRecord('beacon', heroId, storage);
	return { subscribe: record.subscribe, light: record.finish };
}
