import { get } from 'svelte/store';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { beaconRoute, BEACON_STATIONS, openBeaconRecord } from '#lib/learning/beacon-story';
import { openFieldJournal } from '#lib/learning/field-journal';

function memoryStorage() {
	const entries = new Map<string, string>();
	return {
		entries,
		getItem: (key: string) => entries.get(key) ?? null,
		setItem: vi.fn((key: string, value: string) => entries.set(key, value))
	};
}

afterEach(() => vi.unstubAllGlobals());

describe('river beacon story', () => {
	it('counts previously earned stamps once, including discoveries made out of route order', () => {
		const storage = memoryStorage();
		storage.entries.set('laimigi/field-journal/v1/guest/tree', '1');
		storage.entries.set('laimigi/field-journal/v1/guest/workshop', '1');
		storage.entries.set('laimigi/field-journal/v1/guest/library', '1');
		const journal = openFieldJournal(null, storage);
		expect(beaconRoute(get(journal))).toEqual({
			collected: ['workshop', 'tree'],
			next: 'observatory',
			ready: false
		});
		journal.stamp('observatory');
		expect(storage.entries.get('laimigi/field-journal/v1/guest/observatory')).toBe('1');
		expect(beaconRoute([...get(journal), 'observatory'])).toEqual({
			collected: BEACON_STATIONS,
			next: undefined,
			ready: true
		});
	});

	it('requires all three parts, scopes the finale to the current explorer and ignores replays', () => {
		const storage = memoryStorage();
		const guest = openBeaconRecord(null, storage);
		guest.light(['tree', 'garden', 'school']);
		expect(get(guest)).toBe(false);
		expect(storage.setItem).not.toHaveBeenCalled();
		const result = vi.fn();
		const stop = guest.subscribe(result);
		guest.light(BEACON_STATIONS);
		guest.light(BEACON_STATIONS);
		expect(result.mock.calls).toEqual([[false], [true]]);
		expect(storage.setItem).toHaveBeenCalledTimes(1);
		expect(get(openBeaconRecord(null, storage))).toBe(true);
		expect(get(openBeaconRecord('guest', storage))).toBe(false);
		openBeaconRecord('one/two', storage).light(BEACON_STATIONS);
		expect(get(openBeaconRecord('one', storage))).toBe(false);
		expect(get(openFieldJournal(null, storage))).toEqual([]);
		stop();
	});

	it('keeps the finale playable offline when storage rejects reads or writes', () => {
		const failing = {
			getItem: () => {
				throw new Error('Denied');
			},
			setItem: () => {
				throw new Error('Denied');
			}
		};
		for (const storage of [null, failing]) {
			const record = openBeaconRecord('one', storage);
			record.light(BEACON_STATIONS);
			expect(get(record)).toBe(true);
		}
	});

	it('reflects another tab earning or clearing its beacon while subscribed', () => {
		const storage = memoryStorage();
		const browser = new EventTarget();
		vi.stubGlobal('window', browser);
		const record = openBeaconRecord('one', storage);
		const changes = vi.fn();
		const stop = record.subscribe(changes);
		openBeaconRecord('one', storage).light(BEACON_STATIONS);
		const [key] = storage.entries.keys();
		if (!key) throw new Error('Expected a saved beacon');
		const dispatch = (key: string | null) =>
			browser.dispatchEvent(Object.assign(new Event('storage'), { storageArea: storage, key }));
		dispatch('laimigi/river-beacon/v1/hero/two/lit');
		expect(changes.mock.calls).toEqual([[false]]);
		dispatch(key);
		storage.entries.clear();
		dispatch(null);
		expect(changes.mock.calls).toEqual([[false], [true], [false]]);
		stop();
		dispatch(null);
		expect(changes).toHaveBeenCalledTimes(3);
	});
});
