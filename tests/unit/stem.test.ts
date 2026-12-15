import { describe, expect, it } from 'vitest';
import { stemDraft } from '#lib/server/stem';
import { AGE_BANDS, LOCALES } from '#lib/types';
import { lessonSchema } from '#lib/validation';

describe('STEM templates', () => {
	const correct = { '4-6': [0, 1], '7-9': [2, 1], '10-12': [0, 2] };
	for (const band of AGE_BANDS)
		for (const locale of LOCALES) {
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
