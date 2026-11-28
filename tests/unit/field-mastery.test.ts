import { get } from 'svelte/store';
import { describe, expect, it } from 'vitest';
import { openFieldJournal } from '#lib/learning/field-journal';
import { openFieldMastery } from '#lib/learning/field-mastery';

function memoryStorage() {
	const entries = new Map<string, string>();
	return {
		entries,
		getItem: (key: string) => entries.get(key) ?? null,
		setItem: (key: string, value: string) => entries.set(key, value)
	};
}

describe('field mastery', () => {
	it('retains legacy quest stamps without assigning ages', () => {
		const storage = memoryStorage();
		openFieldJournal(null, storage).stamp('tree');
		expect(get(openFieldMastery(null, storage))).toEqual([]);
		openFieldMastery(null, storage).earn('tree', '7-9');
		expect(get(openFieldJournal(null, storage))).toEqual(['tree']);
		expect(get(openFieldMastery(null, storage))).toEqual(['tree/7-9']);
	});

	it('retains distinct bands and places across visits and tabs without duplicating marks', () => {
		const storage = memoryStorage();
		const first = openFieldMastery(null, storage);
		const second = openFieldMastery(null, storage);
		first.earn('garden', '4-6');
		second.earn('garden', '10-12');
		second.earn('library', '7-9');
		first.earn('garden', '4-6');
		expect(get(openFieldMastery(null, storage))).toEqual([
			'library/7-9',
			'garden/4-6',
			'garden/10-12'
		]);
		expect(storage.entries.size).toBe(3);
	});

	it('keeps guest and hero activity separate and permits memory-only play', () => {
		const storage = memoryStorage();
		openFieldMastery(null, storage).earn('school', '4-6');
		openFieldMastery('ada', storage).earn('school', '10-12');
		expect(get(openFieldMastery(null, storage))).toEqual(['school/4-6']);
		expect(get(openFieldMastery('ada', storage))).toEqual(['school/10-12']);
		expect(get(openFieldMastery('ben', storage))).toEqual([]);
		const memory = openFieldMastery(null, null);
		memory.earn('tree', '7-9');
		expect(get(memory)).toEqual(['tree/7-9']);
	});
});
