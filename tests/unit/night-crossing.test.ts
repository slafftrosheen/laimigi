import { get } from 'svelte/store';
import { describe, expect, it } from 'vitest';
import { crossingState, openCrossingLog } from '#lib/learning/night-crossing';

const restored = { beacon: true, 'moon-garden': true };

describe('night ferry log', () => {
	it('requires both restored shores to open a crossing and accept its arrival', () => {
		const log = openCrossingLog(null, null);
		for (const cleared of [
			{ beacon: false, 'moon-garden': false },
			{ beacon: false, 'moon-garden': true },
			{ beacon: true, 'moon-garden': false }
		]) {
			log.arrive('7-9', cleared);
			expect(get(log)).toEqual([]);
			expect(crossingState(cleared, ['7-9'], '7-9')).toBe('locked');
		}
		expect(crossingState(restored, get(log), '7-9')).toBe('ready');
		log.arrive('7-9', restored);
		expect(crossingState(restored, get(log), '7-9')).toBe('sailed');
		expect(crossingState(restored, get(log), '10-12')).toBe('ready');
	});

	it('retains independent marks across age bands and isolates guests and heroes', () => {
		const data = new Map<string, string>();
		const storage = {
			getItem: (key: string) => data.get(key) ?? null,
			setItem: (key: string, value: string) => data.set(key, value)
		};
		const firstTab = openCrossingLog('one', storage);
		const secondTab = openCrossingLog('one', storage);
		firstTab.arrive('10-12', restored);
		secondTab.arrive('4-6', restored);
		secondTab.arrive('4-6', restored);
		expect(get(openCrossingLog('one', storage))).toEqual(['4-6', '10-12']);
		expect(get(openCrossingLog(null, storage))).toEqual([]);
		expect(get(openCrossingLog('two', storage))).toEqual([]);
	});
});
