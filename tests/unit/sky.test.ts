import { it, expect } from 'vitest';
import { AGE_BANDS, LOCALES } from '#lib/types';
import {
	rounds,
	skyGames,
	cargo,
	checkLift,
	wheelGoal,
	checkGears,
	medals,
	skyMarks
} from '#lib/learning/sky';
import { skyText } from '#lib/i18n/sky';
import { stemDraft } from '#lib/server/stem';
import { lessonSchema } from '#lib/validation';
import { parseAtlasMarks } from '#lib/learning/atlas-progress';

for (const band of AGE_BANDS) {
	for (const round of rounds)
		it('can solve both harbour games at ' + band + ' round ' + round, () => {
			const counts = [0, 1, 2, 3, 4, 5];
			expect(
				counts.some((r) =>
					(band === '4-6' ? [0] : counts).some(
						(b) => checkLift(cargo(band, round), r, b).outcome === 'win'
					)
				)
			).toBe(true);
			expect(
				counts
					.slice(1)
					.some((turns) =>
						(band === '4-6' ? [8] : [8, 16, 24]).some((n) =>
							(band === '10-12' ? [false, true] : [false]).some(
								(idler) => checkGears(wheelGoal(band, round), turns, n, idler).outcome === 'win'
							)
						)
					)
			).toBe(true);
		});
	for (const game of skyGames)
		it('validates ' + game + ' for ' + band + ' in three languages', () => {
			for (const locale of LOCALES) {
				const draft = lessonSchema.parse(stemDraft(band, locale, game));
				expect(draft).toMatchObject({ status: 'draft', locale, age_band: band });
				expect(draft.blocks).toHaveLength(8);
				expect(draft.blocks[4]).toMatchObject({ type: 'reflection', unit: 'count' });
				expect(draft.blocks[0]).toMatchObject({
					body: expect.stringContaining(skyText(locale)[game])
				});
			}
		});
}
it('checks capacity, balloon limits and output direction separately', () => {
	const goal = cargo('10-12', 0);
	expect(checkLift(goal, 1, 1).outcome).toBe('low');
	expect(checkLift(goal, 0, 3).outcome).toBe('high');
	expect(checkLift(goal, 4, 0).outcome).toBe('limit');
	expect(checkGears(wheelGoal('10-12', 0), 2, 24, false)).toEqual({ value: 6, outcome: 'reverse' });
	expect(checkGears(wheelGoal('10-12', 0), 2, 24, true)).toEqual({ value: 6, outcome: 'win' });
});
it('counts whole games and all six stations for the cup', () => {
	expect(parseAtlasMarks(skyMarks.map((m) => 'sky-harbour/' + m))).toHaveLength(18);
	expect(medals(true, true, 2, 3, 5).at(-1)).toMatchObject({ count: 3, target: 5 });
	expect(medals(true, true, 3, 3, 6).at(-1)).toMatchObject({ count: 5, target: 5 });
});
