import { describe, expect, it } from 'vitest';
import { AGE_BANDS, LOCALES, type HeroReward, type Lesson, type LessonProgress } from '#lib/types';
import { pairedReadings, rewardDays, lessonSteps } from '#lib/learning/charts';
import { rectangle, BLANK } from '#lib/learning/grid';
import { lessonSchema } from '#lib/validation';
import { stemDraft } from '#lib/server/stem';

describe('Investigation charts', () => {
	it('aligns A and B by trial, preserves zero and does not invent missing observations', () => {
		expect(pairedReadings([null, 0, 1.005, 3, 0, 1.008], 'cm')).toEqual([
			{ a: null, b: 3, gap: null },
			{ a: 0, b: 0, gap: 0 },
			{ a: 1.005, b: 1.008, gap: 0.003 }
		]);
		expect(pairedReadings([12, 3], 'count')[0].gap).toBe(9);
		expect(pairedReadings([0.5, -1], 'count')[0]).toEqual({ a: null, b: null, gap: null });
	});
	it('uses the selected grid metric, including empty designs', () => {
		expect(pairedReadings([rectangle(2, 6), rectangle(3, 4)], 'fence')).toEqual([
			{ a: 16, b: 14, gap: 2 }
		]);
		expect(pairedReadings([BLANK, rectangle(3, 4)], 'tiles')).toEqual([{ a: 0, b: 12, gap: 12 }]);
	});
	it('groups unique awards by Riga calendar day and isolates heroes', () => {
		const reward = {
			child_profile_id: 'a',
			lesson_id: 'l',
			earned_at: '2026-07-01T22:30:00Z',
			location: 'workshop',
			xp: 25
		} satisfies HeroReward;
		expect(
			rewardDays(
				[
					reward,
					reward,
					{ ...reward, child_profile_id: 'b', lesson_id: 'z' },
					{ ...reward, lesson_id: 'k', earned_at: '2026-07-02T10:00:00Z' }
				],
				'a'
			)
		).toEqual([{ date: '2026-07-02', count: 2 }]);
		expect(
			rewardDays(
				Array.from({ length: 10 }, (_, i) => ({
					...reward,
					lesson_id: String(i),
					earned_at: '2026-12-' + (10 + i) + 'T09:00:00Z'
				})),
				'a'
			)[0].date
		).toBe('2026-12-13');
	});
	it('counts steps only for the active hero and current lesson revision', () => {
		const lesson = { id: 'a', content_version: 2, title: 'Test', blocks: [{}, {}] } as Lesson;
		const row = {
			child_profile_id: 'hero',
			lesson_id: 'a',
			content_version: 2,
			last_step: 1,
			updated_at: '2026-12-13'
		} as LessonProgress;
		expect(
			lessonSteps([lesson], [row, { ...row, child_profile_id: 'other', last_step: 2 }], 'hero')[0]
		).toMatchObject({ done: 1, total: 2 });
		expect(lessonSteps([lesson], [{ ...row, content_version: 1 }], 'hero')).toEqual([]);
	});
	it('rejects unknown chart modes and oversized legend names', () => {
		for (const settings of [{ chart: 'line' }, { labelB: 'x'.repeat(41) }, { labelA: null }]) {
			const draft = stemDraft('7-9', 'en', 'data');
			Object.assign(draft.blocks[4], settings);
			expect(lessonSchema.safeParse(draft).success).toBe(false);
		}
	});
	for (const band of AGE_BANDS)
		for (const locale of LOCALES)
			it('validates ' + locale + ' data activities for ' + band, () => {
				const draft = lessonSchema.parse(stemDraft(band, locale, 'data'));
				expect(draft).toMatchObject({ locale, age_band: band, status: 'draft' });
				expect(draft.blocks).toHaveLength(8);
				expect(draft.blocks[4]).toMatchObject({
					type: 'reflection',
					unit: band === '7-9' ? 'cm' : 'count',
					chart: band === '7-9' ? 'gap' : 'bars',
					labelA: expect.stringMatching(/\S/),
					labelB: expect.stringMatching(/\S/)
				});
				expect(
					draft.blocks
						.filter((b) => b.type === 'choice')
						.map((b) => b.options.findIndex((o) => o.id === b.correct_option_id))
				).toEqual({ '4-6': [0, 1], '7-9': [1, 2], '10-12': [2, 0] }[band]);
			});
});
