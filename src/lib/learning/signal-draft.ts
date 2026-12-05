import type { AgeBand } from '#lib/types';
import { browserStorage } from './journal-marks';
import { signalBlueprint, signals, type Signal } from './signal-workshop';

export type SignalDraft = { round: number; slots: (Signal | null)[] };

export function openSignalDraft(heroId: string | undefined, band: AgeBand) {
	const scope = heroId ? `hero/${encodeURIComponent(heroId)}` : 'guest';
	const key = `laimigi/signal-draft/v1/${scope}/${band}`;
	const storage = browserStorage();

	return {
		read(): SignalDraft | null {
			try {
				const raw = storage?.getItem(key);
				if (!raw) return null;
				const draft = JSON.parse(raw) as SignalDraft | null;
				if (
					!draft ||
					!Number.isSafeInteger(draft.round) ||
					draft.round < 0 ||
					!Array.isArray(draft.slots) ||
					(draft.slots.length > 0 &&
						draft.slots.length !== signalBlueprint(band, draft.round).slots) ||
					!draft.slots.every((slot) => slot === null || signals.includes(slot))
				)
					return null;
				return draft;
			} catch {
				return null;
			}
		},
		save(draft: SignalDraft) {
			try {
				storage?.setItem(key, JSON.stringify(draft));
			} catch {
				// The draft remains playable for the current visit.
			}
		}
	};
}
