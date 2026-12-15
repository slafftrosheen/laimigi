import { describe, it, expect } from 'vitest';
import { balancePattern, tipping, moment } from '#lib/learning/balance';
import { pairedReadings } from '#lib/learning/charts';
import { activityWindow, learningReport } from '#lib/learning/report';
import { stemDraft } from '#lib/server/stem';
import { AGE_BANDS, LOCALES, type BlockProgress, type LessonProgress } from '#lib/types';
import { lessonSchema } from '#lib/validation';
describe('Balance investigations', () => {
	it('compares turning effects with a common pivot and distinguishes an empty side from missing input', () => {
		expect(tipping(null, '0x1')).toBeNull();
		expect(tipping('0x1', '0x2')).toBe(0);
		expect(tipping('3x1', '1x2')).toBe(-1);
		expect(tipping('3x1', '1x3')).toBe(0);
		expect(tipping('3x1', '1x4')).toBe(1);
		expect(moment('6x5')).toBe(30);
		expect(pairedReadings(['2x5', '3x3'], 'balance')).toEqual([{ a: 10, b: 9, gap: 1 }]);
		for (const s of ['0', '7x1', '2x6', '2x0', '4x2 ', '3x2x1'])
			expect(balancePattern.test(s)).toBe(false);
	});
	for (const band of AGE_BANDS)
		for (const locale of LOCALES)
			it('builds a ' + locale + ' balance study for ' + band, () => {
				const draft = lessonSchema.parse(stemDraft(band, locale, 'balance'));
				expect(draft).toMatchObject({ locale, age_band: band, status: 'draft' });
				expect(draft.blocks).toHaveLength(8);
				expect(draft.blocks[4]).toMatchObject({
					unit: 'balance',
					labelA: expect.any(String),
					labelB: expect.any(String)
				});
				expect(
					draft.blocks
						.filter((b) => b.type === 'choice')
						.map((b) => b.options.findIndex((o) => o.id === b.correct_option_id))
				).toEqual({ '4-6': [0, 1], '7-9': [1, 2], '10-12': [2, 0] }[band]);
			});
	it('bounds the number of notches in the editor', () => {
		for (const reach of [0, 1, 6, 2.1, '2']) {
			const draft = stemDraft('7-9', 'en', 'balance');
			Object.assign(draft.blocks[4], { reach });
			expect(lessonSchema.safeParse(draft).success).toBe(false);
		}
	});
});
describe('Hero report', () => {
	const lesson = { id: 'a', content_version: 2, ...stemDraft('7-9', 'en', 'balance') };
	const entry: BlockProgress = {
		lesson_id: 'a',
		content_version: 2,
		child_profile_id: 'hero',
		block_id: lesson.blocks[0].id,
		completed_at: '2026-03-29T21:15:00Z'
	};
	const now = new Date('2026-03-30T12:00:00Z');
	it('compares adjacent Riga calendar periods across daylight saving and excludes siblings and old revisions', () => {
		const result = learningReport(
			'hero',
			[lesson],
			[],
			[
				entry,
				entry,
				{ ...entry, child_profile_id: 'other', block_id: lesson.blocks[2].id },
				{ ...entry, content_version: 1, block_id: lesson.blocks[3].id },
				{ ...entry, block_id: 'removed' },
				{ ...entry, block_id: lesson.blocks[1].id, completed_at: '2026-03-23T12:00:00Z' }
			],
			now
		);
		expect(result.kinds.reading).toEqual({ done: 1, total: 3 });
		expect(result.kinds.choice.done).toBe(0);
		expect(result.pending[0].done).toBe(2);
		expect(result.days.at(-1)).toMatchObject({ count: 1, date: '2026-03-30' });
		expect(activityWindow(result.days, 7)).toMatchObject({ active: 1, total: 1, previous: 1 });
		expect(activityWindow(result.days, 28)).toMatchObject({ active: 2, total: 2, previous: 0 });
	});
	it('distinguishes confirmed completions, new starts and untouched lessons', () => {
		const p = {
			child_profile_id: 'hero',
			lesson_id: 'a',
			content_version: 2,
			status: 'completed',
			last_step: 8,
			completed_at: null,
			updated_at: '2026-03-30'
		} satisfies LessonProgress;
		const report = learningReport(
			'hero',
			[lesson, { ...lesson, id: 'b' }, { ...lesson, id: 'c' }],
			[
				p,
				{ ...p, lesson_id: 'b', status: 'in_progress', last_step: 0 },
				{ ...p, lesson_id: 'c', content_version: 1 }
			],
			[],
			now
		);
		expect(report).toMatchObject({ total: 3, completed: 1, started: 1 });
		expect(report.pending.map((row) => row.id)).toEqual(['b']);
		expect(activityWindow(report.days, 7).total).toBe(0);
	});
});
