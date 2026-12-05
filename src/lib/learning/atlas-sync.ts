import { atlasMarks, parseAtlasMarks, type AtlasMark } from './atlas-progress';
import { journalPrefix, type StampStorage } from './journal-marks';

export type AtlasSyncStatus = 'syncing' | 'saved' | 'local';

export function openAtlasSync(
	heroId: string,
	local: StampStorage | null,
	exchange: (marks: AtlasMark[]) => Promise<AtlasMark[]>,
	onStatus: (status: AtlasSyncStatus) => void
) {
	const localKeys = new Map(
		atlasMarks.map((mark) => {
			const slash = mark.indexOf('/');
			return [journalPrefix(mark.slice(0, slash), heroId) + mark.slice(slash + 1), mark];
		})
	);
	const collected = new Set<AtlasMark>();
	const confirmed = new Set<AtlasMark>();
	const listeners = new Set<() => void>();
	let queued = false;
	let busy = false;
	let closed = false;

	function readLocal() {
		if (!local) return;
		try {
			for (const [key, mark] of localKeys) {
				if (local.getItem(key) === '1') collected.add(mark);
			}
		} catch {
			// The enabled journal remains usable when access to browser storage is blocked.
		}
	}

	function remember(key: string) {
		try {
			local?.setItem(key, '1');
		} catch {
			// The in-memory mark can still be saved by the account sync.
		}
	}

	function notify() {
		for (const listener of listeners) listener();
	}

	async function drain() {
		if (closed || busy || !queued) return;
		busy = true;
		queued = false;
		const before = collected.size;
		readLocal();
		if (collected.size !== before) notify();
		onStatus('syncing');
		const pending = [...collected].filter((mark) => !confirmed.has(mark));
		try {
			const saved = new Set(await exchange(pending));
			if (closed) return;
			let changed = false;
			for (const [key, mark] of localKeys) {
				if (!saved.has(mark)) continue;
				confirmed.add(mark);
				if (!collected.has(mark)) {
					collected.add(mark);
					changed = true;
				}
				remember(key);
			}
			if (changed) notify();
			onStatus(pending.every((mark) => saved.has(mark)) ? 'saved' : 'local');
		} catch {
			if (!closed) onStatus('local');
		} finally {
			busy = false;
			if (queued && !closed) void drain();
		}
	}

	function refresh() {
		if (closed || queued) return;
		queued = true;
		queueMicrotask(() => void drain());
	}

	const storage: StampStorage = {
		getItem(key) {
			const mark = localKeys.get(key);
			return mark && collected.has(mark) ? '1' : null;
		},
		setItem(key, value) {
			const mark = localKeys.get(key);
			if (!mark || value !== '1' || collected.has(mark)) return;
			collected.add(mark);
			remember(key);
			refresh();
		},
		watch(refreshJournal) {
			listeners.add(refreshJournal);
			return () => listeners.delete(refreshJournal);
		}
	};

	readLocal();
	return {
		storage,
		refresh,
		onStorage(event: Pick<StorageEvent, 'key'>) {
			if (event.key === null || localKeys.has(event.key)) refresh();
		},
		close() {
			closed = true;
			listeners.clear();
		}
	};
}

export async function exchangeAtlasMarks(url: string, marks: AtlasMark[]) {
	const response = await fetch(url, {
		method: 'POST',
		redirect: 'error',
		body: new URLSearchParams({ marks: marks.join(',') }),
		keepalive: true,
		signal: AbortSignal.timeout(10_000)
	});
	if (!response.ok) throw new Error('Atlas progress is unavailable');
	const result: unknown = await response.json();
	const saved = parseAtlasMarks(result);
	if (!saved) throw new Error('The atlas returned an invalid journal');
	return saved;
}
