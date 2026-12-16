import { describe, expect, it, vi } from 'vitest';
import { openAtlasSync } from '#lib/learning/atlas-sync';
import {
	atlasMarks,
	parseAtlasMarks,
	summarizeAtlas,
	type AtlasMark
} from '#lib/learning/atlas-progress';
import { openFieldJournal } from '#lib/learning/field-journal';
import { journalPrefix } from '#lib/learning/journal-marks';

function storage(seed: [string, string][] = []) {
	const values = new Map(seed);
	return {
		getItem: (key: string) => values.get(key) ?? null,
		setItem: (key: string, value: string) => void values.set(key, value)
	};
}

describe('hero atlas sync', () => {
	it('keeps the complete catalog within the upload and single hero read limits', () => {
		expect(new URLSearchParams({ marks: atlasMarks.join(',') }).toString().length).toBeLessThan(
			4000
		);
		expect(atlasMarks.length).toBeLessThanOrEqual(1000);
		expect(parseAtlasMarks(atlasMarks)).toEqual(atlasMarks);
		expect(parseAtlasMarks(['river-survey/7-9/3'])).toBeNull();
	});

	it('imports only this hero’s legacy marks and sends a mark earned during an upload', async () => {
		const prefix = journalPrefix('field-journal', 'hero-one');
		const local = storage([
			[prefix + 'garden', '1'],
			[journalPrefix('field-journal', 'hero-two') + 'library', '1'],
			[journalPrefix('field-journal') + 'tree', '1']
		]);
		const first = Promise.withResolvers<AtlasMark[]>();
		const exchange = vi
			.fn<(marks: AtlasMark[]) => Promise<AtlasMark[]>>()
			.mockReturnValueOnce(first.promise)
			.mockResolvedValue([
				'field-journal/garden',
				'field-journal/school',
				'field-journal/workshop'
			]);
		const status = vi.fn();
		const sync = openAtlasSync('hero-one', local, exchange, status);
		const journal = openFieldJournal('hero-one', sync.storage);
		const observed = vi.fn();
		const unsubscribe = journal.subscribe(observed);

		sync.refresh();
		await vi.waitFor(() => expect(exchange).toHaveBeenNthCalledWith(1, ['field-journal/garden']));
		journal.stamp('school');
		first.resolve(['field-journal/garden', 'field-journal/workshop']);
		await vi.waitFor(() => expect(exchange).toHaveBeenNthCalledWith(2, ['field-journal/school']));
		expect(observed).toHaveBeenLastCalledWith(['school', 'workshop', 'garden']);
		expect(local.getItem(prefix + 'workshop')).toBe('1');
		expect(local.getItem(prefix + 'library')).toBeNull();
		expect(status).toHaveBeenLastCalledWith('saved');
		unsubscribe();
		sync.close();
	});

	it('preserves local progress and resends it after a failed exchange', async () => {
		const local = storage();
		const exchange = vi
			.fn<(marks: AtlasMark[]) => Promise<AtlasMark[]>>()
			.mockRejectedValueOnce(new Error('offline'))
			.mockResolvedValue(['field-journal/garden']);
		const status = vi.fn();
		const sync = openAtlasSync('hero-one', local, exchange, status);
		const journal = openFieldJournal('hero-one', sync.storage);
		journal.stamp('garden');
		await vi.waitFor(() => expect(status).toHaveBeenLastCalledWith('local'));
		expect(local.getItem(journalPrefix('field-journal', 'hero-one') + 'garden')).toBe('1');
		sync.refresh();
		await vi.waitFor(() => expect(status).toHaveBeenLastCalledWith('saved'));
		expect(exchange.mock.calls).toEqual([[['field-journal/garden']], [['field-journal/garden']]]);
		sync.close();
	});

	it('reports family progress for the profile age without promoting other bands', () => {
		const marks: AtlasMark[] = [
			'field-mastery/tree/7-9',
			'field-mastery/tree/10-12',
			'field-mastery/school/10-12',
			'field-journal/school',
			'field-journal/observatory',
			'field-journal/workshop',
			'field-journal/library',
			'field-journal/garden',
			'field-journal/tree',
			'river-beacon/lit',
			'moon-garden/bloomed',
			'night-crossing/10-12',
			'signal-workshop/10-12',
			'river-archive/10-12',
			'ranger-camp/7-9/scout',
			'ranger-camp/7-9/scout',
			'mail-run/7-9/stars',
			'mail-run/7-9/stars-precise',
			'mail-run/10-12/orchard',
			'mail-run/10-12/reed',
			'river-survey/10-12/0',
			'river-survey/10-12/0',
			'river-survey/10-12/2',
			'sky-harbour/7-9/lift/0',
			'sky-harbour/7-9/lift/0',
			'sky-harbour/10-12/gears/2',
			'firefly-pond/10-12/flight'
		];
		expect(summarizeAtlas(marks, '7-9')).toEqual({
			stations: 1,
			lift: 1,
			gears: 0,
			medals: 0,
			pond: 0,
			totalStations: 6,
			chapters: 2,
			totalChapters: 5,
			patches: 1,
			totalPatches: 3,
			postStamps: 1,
			seals: 1,
			totalPosts: 5,
			surveys: 0,
			totalSurveys: 3
		});
		expect(summarizeAtlas(marks, '10-12')).toEqual({
			stations: 2,
			lift: 0,
			gears: 1,
			medals: 1,
			pond: 1,
			totalStations: 6,
			chapters: 5,
			totalChapters: 5,
			patches: 0,
			totalPatches: 3,
			postStamps: 2,
			seals: 0,
			totalPosts: 5,
			surveys: 2,
			totalSurveys: 3
		});
	});
});
