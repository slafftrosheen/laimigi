import { describe, it, expect } from 'vitest';
import {
	BLANK,
	rectangle,
	toggleSquare,
	measureGrid,
	gridPattern,
	gridValue
} from '#lib/learning/grid';
import { stemDraft } from '#lib/server/stem';
import { AGE_BANDS, LOCALES } from '#lib/types';
import { lessonSchema } from '#lib/validation';

describe('Grid investigations', () => {
	it('counts only exposed edges for every rectangle up to six by six', () => {
		for (let r = 1; r <= 6; r++)
			for (let c = 1; c <= 6; c++) {
				const mask = rectangle(r, c);
				expect(mask).toMatch(gridPattern);
				expect(measureGrid(mask)).toEqual({ area: r * c, perimeter: 2 * (r + c) });
			}
	});
	it('never joins opposite ends of two rows or skips an inner edge', () => {
		expect(measureGrid(BLANK)).toEqual({ area: 0, perimeter: 0 });
		expect(measureGrid(toggleSquare(toggleSquare(BLANK, 5), 6))).toEqual({ area: 2, perimeter: 8 });
		expect(measureGrid(toggleSquare(rectangle(3, 3), 7))).toEqual({ area: 8, perimeter: 16 });
		expect(gridValue(rectangle(2, 6), 'tiles')).toBe(12);
		expect(gridValue(rectangle(2, 6), 'fence')).toBe(16);
		expect(gridValue(rectangle(3, 4), 'fence')).toBe(14);
		expect(measureGrid(toggleSquare(toggleSquare(rectangle(3, 4), 0), 19))).toEqual({
			area: 12,
			perimeter: 16
		});
	});
	it('rejects free text and incomplete grids', () => {
		for (const bad of ['1', '', BLANK + '1', 'x'.repeat(36), BLANK + '\n'])
			expect(gridPattern.test(bad)).toBe(false);
	});
	for (const band of AGE_BANDS)
		for (const locale of LOCALES) {
			it(`builds an editable ${locale} grid investigation for ${band}`, () => {
				const draft = lessonSchema.parse(stemDraft(band, locale, 'garden'));
				expect(draft).toMatchObject({
					status: 'draft',
					locale,
					age_band: band,
					location: 'workshop'
				});
				expect(draft.blocks).toHaveLength(8);
				expect(draft.blocks[4]).toMatchObject({
					type: 'reflection',
					unit: band === '10-12' ? 'fence' : 'tiles'
				});
				expect(
					draft.blocks
						.filter((b) => b.type === 'choice')
						.map((b) => b.options.findIndex((o) => o.id === b.correct_option_id))
				).toEqual({ '4-6': [1, 0], '7-9': [2, 1], '10-12': [0, 1] }[band]);
			});
		}
});
