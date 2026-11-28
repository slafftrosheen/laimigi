import { AGE_BANDS, type AgeBand } from '#lib/types';
import { openJournalMarks, type StampStorage } from './journal-marks';
import type { QuestId } from './quests';

export type CrossingShores = Record<QuestId, boolean>;

export function crossingOpen(cleared: CrossingShores) {
	return cleared.beacon && cleared['moon-garden'];
}

export function crossingState(cleared: CrossingShores, sailed: readonly AgeBand[], band: AgeBand) {
	if (!crossingOpen(cleared)) return 'locked';
	return sailed.includes(band) ? 'sailed' : 'ready';
}

export function openCrossingLog(heroId?: string | null, storage?: StampStorage | null) {
	const marks = openJournalMarks('night-crossing', AGE_BANDS, heroId, storage);
	return {
		subscribe: marks.subscribe,
		arrive(band: AgeBand, cleared: CrossingShores) {
			if (crossingOpen(cleared)) marks.mark(band);
		}
	};
}
