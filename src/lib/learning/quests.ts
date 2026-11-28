import type { WorldLocation } from '#lib/types';
import { openJournalMarks, type StampStorage } from './journal-marks';

export const questIds = ['beacon', 'moon-garden'] as const;
export type QuestId = (typeof questIds)[number];

export const quests = {
	beacon: {
		stations: ['observatory', 'workshop', 'tree'],
		finale: 'beacon',
		image: 'world/beacon-chamber.webp',
		anchor: 'river-beacon',
		collection: 'river-beacon',
		mark: 'lit'
	},
	'moon-garden': {
		stations: ['garden', 'library', 'school'],
		finale: 'greenhouse',
		image: 'world/moon-garden.webp',
		anchor: 'moon-garden',
		collection: 'moon-garden',
		mark: 'bloomed'
	}
} as const satisfies Record<
	QuestId,
	{
		stations: readonly WorldLocation[];
		finale: string;
		image: string;
		anchor: string;
		collection: string;
		mark: string;
	}
>;

export function readQuest(value: string | null | undefined): QuestId | null {
	return questIds.find((id) => id === value) ?? null;
}

type QuestStation<Id extends QuestId> = (typeof quests)[Id]['stations'][number];

export function questRoute<Id extends QuestId>(id: Id, stamps: readonly WorldLocation[]) {
	const stations: readonly QuestStation<Id>[] = quests[id].stations;
	const collected = stations.filter((station) => stamps.includes(station));
	const next = stations.find((station) => !stamps.includes(station));
	return { collected, next, ready: next === undefined };
}

/** Keep the original beacon collection and mark so earlier browsers retain the restored lamp. */
export function openQuestRecord(
	id: QuestId,
	heroId?: string | null,
	storage?: StampStorage | null
) {
	const { collection, mark } = quests[id];
	const marks = openJournalMarks(collection, [mark], heroId, storage);
	return {
		subscribe(run: (finished: boolean) => void) {
			return marks.subscribe((saved) => run(saved.includes(mark)));
		},
		finish(stamps: readonly WorldLocation[]) {
			if (questRoute(id, stamps).ready) marks.mark(mark);
		}
	};
}
