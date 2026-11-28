import { get } from 'svelte/store';
import { describe, expect, it } from 'vitest';
import { openFieldJournal } from '#lib/learning/field-journal';

function memoryStorage() {
	const entries = new Map<string, string>();
	return {
		entries,
		getItem: (key: string) => entries.get(key) ?? null,
		setItem: (key: string, value: string) => entries.set(key, value)
	};
}

describe('field journal', () => {
	it('keeps separate guest and hero stamps across visits', () => {
		const storage = memoryStorage();
		openFieldJournal(undefined, storage).stamp('library');
		openFieldJournal('one', storage).stamp('school');
		expect(get(openFieldJournal(undefined, storage))).toEqual(['library']);
		expect(get(openFieldJournal('one', storage))).toEqual(['school']);
		expect(get(openFieldJournal('two', storage))).toEqual([]);
	});

	it('merges independent discoveries and makes repeat visits idempotent', () => {
		const storage = memoryStorage();
		const first = openFieldJournal(null, storage);
		const second = openFieldJournal(null, storage);
		first.stamp('garden');
		second.stamp('observatory');
		first.stamp('garden');
		expect(get(first)).toEqual(['observatory', 'garden']);
		expect(storage.entries.size).toBe(2);
		expect([...storage.entries.values()]).toEqual(['1', '1']);
	});

	it('ignores malformed values and recovers them when a stamp is earned', () => {
		const storage = memoryStorage();
		const journal = openFieldJournal(null, storage);
		journal.stamp('tree');
		const [treeKey] = storage.entries.keys();
		if (!treeKey) throw new Error('Expected a saved stamp');
		storage.entries.set(treeKey, 'invalid');
		expect(get(journal)).toEqual([]);
		journal.stamp('tree');
		expect(storage.entries.get(treeKey)).toBe('1');
	});

	it('retains earned stamps in memory if writes fail', () => {
		const storage = {
			getItem: () => null,
			setItem() {
				throw new Error('Unavailable');
			}
		};
		const journal = openFieldJournal(null, storage);
		journal.stamp('workshop');
		journal.stamp('tree');
		expect(get(journal)).toEqual(['workshop', 'tree']);
	});
});
