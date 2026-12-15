import { describe, expect, it } from 'vitest';
import { stemDraft } from '#lib/server/stem';
import { AGE_BANDS, LOCALES } from '#lib/types';
import { lessonSchema } from '#lib/validation';

describe('STEM templates', () => {
	const correct = { '4-6': [0, 1], '7-9': [2, 1], '10-12': [0, 2] };
	for (const band of AGE_BANDS)
		for (const locale of LOCALES) {
			it(`creates a field investigation with the right tool and answers for ${band} in ${locale}`, () => {
				const draft = lessonSchema.parse(stemDraft(band, locale, 'field'));
				expect(draft).toMatchObject({ age_band: band, locale, status: 'draft' });
				expect(draft.blocks).toHaveLength(8);
				expect(draft.blocks.filter((b) => b.type === 'reflection').map((b) => b.unit)).toEqual([
					'off',
					{ '4-6': 'count', '7-9': 's', '10-12': 'ml' }[band],
					'off'
				]);
				expect(
					draft.blocks
						.filter((b) => b.type === 'choice')
						.map((b) => b.options.findIndex((o) => o.id === b.correct_option_id))
				).toEqual({ '4-6': [0, 2], '7-9': [1, 1], '10-12': [0, 2] }[band]);
			});
			it(`creates an instrumented ${locale} investigation for ${band}`, () => {
				const draft = lessonSchema.parse(stemDraft(band, locale, 'lab'));
				expect(draft.status).toBe('draft');
				expect(draft.blocks).toHaveLength(8);
				expect(draft.blocks[4]).toMatchObject({
					type: 'reflection',
					unit: { '4-6': 'count', '7-9': 'cm', '10-12': 's' }[band]
				});
				expect(
					draft.blocks
						.filter((b) => b.type === 'choice')
						.map((b) => b.options.findIndex((o) => o.id === b.correct_option_id))
				).toEqual({ '4-6': [1, 0], '7-9': [2, 0], '10-12': [1, 1] }[band]);
			});
			it(`creates independent ${locale} drafts for ${band} with valid answer keys`, () => {
				const ids = new Set<string>();
				for (let i = 0; i < 2; i++) {
					const draft = lessonSchema.parse(stemDraft(band, locale));
					expect(draft).toMatchObject({
						status: 'draft',
						locale,
						age_band: band,
						location: 'workshop'
					});
					expect(draft.blocks.map((b) => b.type)).toEqual([
						'reading',
						'reflection',
						'choice',
						'reading',
						'reflection',
						'choice',
						'reading',
						'reflection'
					]);
					const answers = [];
					for (const block of draft.blocks) {
						expect(ids.has(block.id)).toBe(false);
						ids.add(block.id);
						if (block.type !== 'choice') continue;
						answers.push(block.options.findIndex((o) => o.id === block.correct_option_id));
						for (const option of block.options) {
							expect(ids.has(option.id)).toBe(false);
							ids.add(option.id);
						}
					}
					expect(answers).toEqual(correct[band]);
				}
			});
		}
});
