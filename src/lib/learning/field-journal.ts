import { LOCATIONS, type WorldLocation } from '#lib/types';

type StampStorage = Pick<Storage, 'getItem' | 'setItem'>;
type Subscriber = (completed: WorldLocation[]) => void;

function browserStorage(): StampStorage | null {
	try {
		return typeof window === 'undefined' ? null : window.localStorage;
	} catch {
		return null;
	}
}

/** Each completed place has its own key, so discoveries in two tabs can be saved independently. */
export function openFieldJournal(heroId?: string | null, storage = browserStorage()) {
	const scope = heroId ? `hero/${encodeURIComponent(heroId)}` : 'guest';
	const prefix = `laimigi/field-journal/v1/${scope}/`;
	const collected = new Set<WorldLocation>();
	const pending = new Set<WorldLocation>();
	const subscribers = new Set<Subscriber>();

	function refresh() {
		if (!storage) return;
		try {
			for (const place of LOCATIONS) {
				if (storage.getItem(prefix + place) === '1') collected.add(place);
				else if (!pending.has(place)) collected.delete(place);
			}
		} catch {
			// Keep the current journal playable when browser storage is blocked.
		}
	}

	function snapshot() {
		return LOCATIONS.filter((place) => collected.has(place));
	}

	function notify() {
		const completed = snapshot();
		for (const run of subscribers) run(completed);
	}

	function onStorage(event: StorageEvent) {
		if (event.storageArea !== storage || (event.key !== null && !event.key.startsWith(prefix))) {
			return;
		}
		refresh();
		notify();
	}

	return {
		subscribe(run: Subscriber) {
			if (!subscribers.size && storage && typeof window !== 'undefined') {
				window.addEventListener('storage', onStorage);
			}
			subscribers.add(run);
			refresh();
			run(snapshot());
			return () => {
				subscribers.delete(run);
				if (!subscribers.size && typeof window !== 'undefined') {
					window.removeEventListener('storage', onStorage);
				}
			};
		},
		stamp(place: WorldLocation) {
			if (!LOCATIONS.includes(place)) return;
			refresh();
			const alreadyCollected = collected.has(place);
			if (alreadyCollected && !pending.has(place)) return;
			try {
				if (!storage) pending.add(place);
				else {
					storage.setItem(prefix + place, '1');
					pending.delete(place);
				}
			} catch {
				pending.add(place);
			}
			collected.add(place);
			if (!alreadyCollected) notify();
		}
	};
}
