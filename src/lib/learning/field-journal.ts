import { LOCATIONS } from '#lib/types';
import { openJournalMarks, type StampStorage } from './journal-marks';

export function openFieldJournal(heroId?: string | null, storage?: StampStorage | null) {
	const marks = openJournalMarks('field-journal', LOCATIONS, heroId, storage);
	return { subscribe: marks.subscribe, stamp: marks.mark };
}
