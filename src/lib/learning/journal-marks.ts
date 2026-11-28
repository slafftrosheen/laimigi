export type StampStorage = Pick<Storage, 'getItem' | 'setItem'>;

function browserStorage(): StampStorage | null {
	try {
		return typeof window === 'undefined' ? null : window.localStorage;
	} catch {
		return null;
	}
}

/** One key per mark keeps independent discoveries from overwriting each other across tabs. */
export function openJournalMarks<Key extends string>(
	collection: string,
	keys: readonly Key[],
	heroId?: string | null,
	storage: StampStorage | null = browserStorage()
) {
	type Subscriber = (completed: Key[]) => void;
	const scope = heroId ? `hero/${encodeURIComponent(heroId)}` : 'guest';
	const prefix = `laimigi/${collection}/v1/${scope}/`;
	const collected = new Set<Key>();
	const pending = new Set<Key>();
	const subscribers = new Set<Subscriber>();

	function refresh() {
		if (!storage) return;
		try {
			for (const key of keys) {
				if (storage.getItem(prefix + key) === '1') collected.add(key);
				else if (!pending.has(key)) collected.delete(key);
			}
		} catch {
			// Keep the current journal playable when browser storage is blocked.
		}
	}

	function snapshot() {
		return keys.filter((key) => collected.has(key));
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
		mark(key: Key) {
			if (!keys.includes(key)) return;
			refresh();
			const alreadyCollected = collected.has(key);
			if (alreadyCollected && !pending.has(key)) return;
			try {
				if (!storage) pending.add(key);
				else {
					storage.setItem(prefix + key, '1');
					pending.delete(key);
				}
			} catch {
				pending.add(key);
			}
			collected.add(key);
			if (!alreadyCollected) notify();
		}
	};
}
