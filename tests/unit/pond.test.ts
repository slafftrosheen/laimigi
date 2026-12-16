import { describe, it, expect } from 'vitest';
import { AGE_BANDS, LOCALES } from '#lib/types';
import {
	games,
	pondRounds,
	flightGoal,
	flightPath,
	checkFlight,
	lanternGoal,
	flashSequence,
	checkLanterns
} from '#lib/learning/pond';
import { stemDraft } from '#lib/server/stem';
import { lessonSchema } from '#lib/validation';
import { pondText } from '#lib/i18n/pond';
import { parseAtlasMarks } from '#lib/learning/atlas-progress';

describe('Firefly Pond', () => {
	for (const band of AGE_BANDS) {
		for (const round of pondRounds) {
			it('has a reachable flight and rhythm for ' + band + ' puzzle ' + round, () => {
				const goal = flightGoal(band, round);
				const paths = Array.from({ length: 5 }, (_, i) =>
					Array.from({ length: band === '4-6' ? 1 : 4 }, (_, j) =>
						flightPath(goal.start, i + 1, j + 1)
					)
				).flat();
				expect(paths.some((path) => checkFlight(path, goal) === 'win')).toBe(true);
				const beat = lanternGoal(band, round);
				const rows = Array.from({ length: 2 ** beat.pattern.length }, (_, n) =>
					n.toString(2).padStart(beat.pattern.length, '0')
				);
				const valid = rows.filter((row) => checkLanterns(row, beat) === 'win');
				expect(valid.length).toBeGreaterThan(0);
				for (const row of valid) expect(flashSequence(row, beat.loops).at(-1)).toBe(beat.total);
			});
		}
		for (const game of games) {
			it('validates the ' + band + ' ' + game + ' drafts in all languages', () => {
				expect(parseAtlasMarks(['firefly-pond/' + band + '/' + game])).not.toBeNull();
				for (const lang of LOCALES) {
					const draft = lessonSchema.parse(stemDraft(band, lang, game));
					expect(draft).toMatchObject({ status: 'draft', locale: lang, age_band: band });
					expect(draft.blocks).toHaveLength(8);
					expect(draft.blocks[4]).toMatchObject({ type: 'reflection', unit: 'count' });
					expect(draft.blocks[0]).toMatchObject({
						body: expect.stringContaining(pondText(lang)[game])
					});
				}
			});
		}
	}
	it('checks intermediate stops and mirror order as well as totals', () => {
		expect(checkFlight(flightPath(2, 3, 4), flightGoal('10-12', 0))).toBe('miss');
		expect(checkLanterns('11100', lanternGoal('10-12', 0))).toBe('mirror');
		expect(flashSequence('101', 2)).toEqual([1, 1, 2, 3, 3, 4]);
	});
});
