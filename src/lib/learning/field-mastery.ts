import { AGE_BANDS, LOCATIONS, type AgeBand, type WorldLocation } from '#lib/types';
import { openJournalMarks, type StampStorage } from './journal-marks';

export type FieldMark = `${WorldLocation}/${AgeBand}`;

export function fieldMark(location: WorldLocation, band: AgeBand): FieldMark {
	return `${location}/${band}`;
}

const marks = LOCATIONS.flatMap((location) => AGE_BANDS.map((band) => fieldMark(location, band)));

export function openFieldMastery(heroId?: string | null, storage?: StampStorage | null) {
	const journal = openJournalMarks('field-mastery', marks, heroId, storage);
	return {
		subscribe: journal.subscribe,
		earn(location: WorldLocation, band: AgeBand) {
			journal.mark(fieldMark(location, band));
		}
	};
}
