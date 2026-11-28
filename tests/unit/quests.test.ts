import { describe, expect, it } from 'vitest';
import { get } from 'svelte/store';
import { LOCALES, LOCATIONS } from '#lib/types';
import { questCopy, stationCopy } from '#lib/i18n/quests';
import { openBeaconRecord } from '#lib/learning/beacon-story';
import { openFieldJournal } from '#lib/learning/field-journal';
import { openQuestRecord, questIds, questRoute, quests, readQuest } from '#lib/learning/quests';

function memory() {
	const data = new Map<string, string>();
	return {
		data,
		getItem: (key: string) => data.get(key) ?? null,
		setItem: (key: string, value: string) => data.set(key, value)
	};
}

describe('quest book', () => {
	it('assigns each station to one story and supplies its localized task, prize and CTA', () => {
		expect(questIds.flatMap((id) => [...quests[id].stations]).sort()).toEqual(
			[...LOCATIONS].sort()
		);
		for (const locale of LOCALES) {
			for (const id of questIds) {
				const story = questCopy(locale, id);
				expect(story.title).toBeTruthy();
				expect(story.replay).toBeTruthy();
				for (const site of quests[id].stations) {
					const entry = stationCopy(locale, site);
					expect(
						[entry.item, entry.goal, entry.visit].every((text) => text.trim().length > 0)
					).toBe(true);
				}
			}
		}
	});
	it('resolves only known trail links', () => {
		for (const id of questIds) expect(readQuest(id)).toBe(id);
		for (const link of [undefined, null, '', 'greenhouse', 'beacon/'])
			expect(readQuest(link)).toBeNull();
	});
	it('credits existing stamps in route order, even when the other three stations were already cleared', () => {
		const stamps = [...quests.beacon.stations, 'school', 'garden', 'garden'] as const;
		expect(questRoute('moon-garden', stamps)).toEqual({
			collected: ['garden', 'school'],
			next: 'library',
			ready: false
		});
		expect(questRoute('moon-garden', [...stamps, 'library']).ready).toBe(true);
	});
	it('loads the released beacon mark, leaves guest and hero records separate, and gates the new finale', () => {
		const storage = memory();
		storage.data.set('laimigi/river-beacon/v1/hero/old/lit', '1');
		for (const station of quests['moon-garden'].stations)
			storage.data.set('laimigi/field-journal/v1/hero/old/' + station, '1');
		expect(get(openQuestRecord('beacon', 'old', storage))).toBe(true);
		const moon = openQuestRecord('moon-garden', 'old', storage);
		expect(get(moon)).toBe(false);
		moon.finish(quests.beacon.stations);
		expect(get(moon)).toBe(false);
		moon.finish(get(openFieldJournal('old', storage)));
		expect(storage.data.get('laimigi/moon-garden/v1/hero/old/bloomed')).toBe('1');
		expect(get(openQuestRecord('moon-garden', 'old', storage))).toBe(true);
		expect(get(openQuestRecord('moon-garden', null, storage))).toBe(false);
		expect(get(openBeaconRecord('old', storage))).toBe(true);
	});
	it('retains separate in-memory records for each quest when local storage is unavailable', () => {
		const beacon = openQuestRecord('beacon', 'one', null);
		const moon = openQuestRecord('moon-garden', 'one', null);
		moon.finish(quests['moon-garden'].stations);
		expect(get(moon)).toBe(true);
		expect(get(beacon)).toBe(false);
	});
});
