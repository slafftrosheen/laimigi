import { describe, it, expect } from 'vitest';
import { spin, spinPattern, spinSummary, wheels } from '#lib/learning/spinner';
import { experimentBook, type SavedExperiment } from '#lib/learning/notebook';
import { pairedReadings } from '#lib/learning/charts';
import { activityWindow, learningReport } from '#lib/learning/report';
import { stemDraft } from '#lib/server/stem';
import { AGE_BANDS, LOCALES } from '#lib/types';
import { lessonSchema } from '#lib/validation';
describe('Chance spinners', () => {
	it('keeps sector order through partial draws and stops at the configured size', () => {
		expect(wheels({})).toEqual({ suns: [2, 6], size: 8 });
		const first = spin(null, 16, false);
		expect(first).toMatch(/^s[0-7]$/);
		const all = spin(first, 16, true);
		expect(all.startsWith(first)).toBe(true);
		expect(spin(all, 16, false)).toBe(all);
		expect(spinSummary(all, 0)).toMatchObject({ hits: 0, count: 16 });
		expect(spinSummary(all, 8).hits).toBe(16);
		expect(spinSummary('s7024', 3)).toEqual({ sectors: [7, 0, 2, 4], hits: 2, count: 4 });
		for (const v of ['s', 's8', 's33 ', '1', 's' + '0'.repeat(17)])
			expect(spinPattern.test(v)).toBe(false);
	});
	it('counts suns only in full sets, including a recorded zero', () => {
		expect(pairedReadings(['s7', 's7777', 's0000', 's3321'], 'spinner', { spins: 4 })).toEqual([
			{ a: null, b: 4, gap: null },
			{ a: 0, b: 4, gap: 4 }
		]);
		expect(pairedReadings([0, 2])).toEqual([{ a: 0, b: 2, gap: 2 }]);
		expect(pairedReadings(['1'.repeat(36), '0'.repeat(36)], 'tiles')).toEqual([
			{ a: 36, b: 0, gap: 36 }
		]);
	});
	for (const band of AGE_BANDS)
		for (const locale of LOCALES)
			it('builds a ' + locale + ' spinner study for ' + band, () => {
				const draft = lessonSchema.parse(stemDraft(band, locale, 'spinner'));
				expect(draft).toMatchObject({ locale, age_band: band, status: 'draft' });
				expect(draft.blocks).toHaveLength(8);
				expect(draft.blocks[4]).toMatchObject({
					unit: 'spinner',
					...{
						'4-6': { sunsA: 8, sunsB: 0, spins: 4 },
						'7-9': { sunsA: 2, sunsB: 6, spins: 8 },
						'10-12': { sunsA: 4, sunsB: 4, spins: 16 }
					}[band],
					labelA: expect.any(String),
					labelB: expect.any(String)
				});
				expect(
					draft.blocks
						.filter((b) => b.type === 'choice')
						.map((b) => b.options.findIndex((o) => o.id === b.correct_option_id))
				).toEqual({ '4-6': [0, 1], '7-9': [1, 2], '10-12': [2, 0] }[band]);
			});

	it('rejects invalid wheel and sample sizes', () => {
		for (const settings of [
			{ sunsA: -1 },
			{ sunsB: 9 },
			{ sunsA: 2.5 },
			{ spins: 6 },
			{ spins: '4' }
		]) {
			const draft = stemDraft('7-9', 'en', 'spinner');
			Object.assign(draft.blocks[4], settings);
			expect(lessonSchema.safeParse(draft).success).toBe(false);
		}
	});
});
describe('Experiment reports', () => {
	const lesson = { id: 'a', content_version: 2, ...stemDraft('7-9', 'en', 'spinner') };
	const row: SavedExperiment = {
		lesson_id: 'a',
		child_profile_id: 'hero',
		block_id: lesson.blocks[4].id,
		revision: 1,
		content_version: 2,
		readings: ['s00000000', 's77777777', 's00000000', 's77777777', 's00007777', 's0']
	};
	it('keeps unpaired values out of the means and omits unrelated or empty experiments', () => {
		const report = experimentBook(
			'hero',
			[lesson],
			[
				row,
				{ ...row, child_profile_id: 'other' },
				{ ...row, content_version: 1 },
				{ ...row, lesson_id: 'missing' },
				{ ...row, block_id: 'deleted' },
				{ ...row, readings: [null, null] }
			]
		);
		expect(report).toHaveLength(1);
		expect(report[0]).toMatchObject({ values: 5, complete: 2, meanA: 4, meanB: 2, gap: 6 });
		expect(report[0]).not.toHaveProperty('readings');
		const [partial] = experimentBook('hero', [lesson], [{ ...row, readings: ['s0', null] }]);
		expect(partial).toMatchObject({ values: 0, complete: 0, meanA: null, meanB: null, gap: null });
	});
	it('filters both periods and day details by the same step type', () => {
		const steps = [0, 1, 4].map((i) => ({
			lesson_id: 'a',
			content_version: 2,
			child_profile_id: 'hero',
			block_id: lesson.blocks[i].id,
			completed_at: i === 1 ? '2026-03-23T12:00:00Z' : '2026-03-30T12:00:00Z'
		}));
		const { days } = learningReport('hero', [lesson], [], steps, new Date('2026-03-30T12:00:00Z'));
		const view = activityWindow(days, 7, 'reflection');
		expect(view).toMatchObject({ previous: 1, total: 1, active: 1 });
		expect(view.visible.at(-1)?.lessons).toEqual({ a: 1 });
		expect(activityWindow(days, 28, 'reflection')).toMatchObject({
			previous: 0,
			total: 2,
			active: 2
		});
		expect(activityWindow(days, 7, 'reading')).toMatchObject({ previous: 0, total: 1 });
		expect(activityWindow(days, 7, 'choice').visible.at(-1)?.lessons).toEqual({});
		expect(activityWindow(days, 7).total).toBe(2);
	});
});
