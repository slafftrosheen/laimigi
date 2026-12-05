import { describe, expect, it } from 'vitest';
import { AGE_BANDS } from '#lib/types';
import {
	checkSurvey,
	openRiverSurvey,
	riverSurvey,
	surveyMark,
	surveyRounds,
	surveySites
} from '#lib/learning/river-survey';

describe('river survey', () => {
	it.each(AGE_BANDS)('has exactly one defensible answer in each %s round', (band) => {
		for (const round of surveyRounds) {
			const survey = riverSurvey(band, round);
			const pairs =
				survey.type === 'evidence'
					? [
							[0, 1],
							[0, 2],
							[1, 2]
						]
					: [[]];
			const solutions = surveySites.flatMap((site) =>
				pairs.filter((pair) => checkSurvey(survey, site, pair) === 'correct')
			);
			expect(solutions).toHaveLength(1);
		}
	});

	it('requires two distinct records from equally long visits and handles reversed selection', () => {
		const survey = riverSurvey('10-12', 0);
		expect(checkSurvey(survey, null, [0, 1])).toBe('choose');
		expect(checkSurvey(survey, 'island', [0, 0])).toBe('pair');
		expect(checkSurvey(survey, 'island', [0, 3])).toBe('pair');
		expect(checkSurvey(survey, 'island', [0, 1, 2])).toBe('pair');
		expect(checkSurvey(survey, 'reeds', [0, 1])).toBe('duration');
		expect(checkSurvey(survey, 'reeds', [0, 2])).toBe('change');
		expect(checkSurvey(survey, 'island', [1, 0])).toBe('correct');
	});

	it('restores a filed round within the same hero and age without changing the others', () => {
		const data = new Map<string, string>();
		const storage = {
			getItem: (key: string) => data.get(key) ?? null,
			setItem: (key: string, value: string) => data.set(key, value)
		};
		const mark = surveyMark('4-6', 0);
		openRiverSurvey('hero/a', storage).mark(mark);
		openRiverSurvey('hero/a', storage).mark(mark);
		expect(data.size).toBe(1);
		openRiverSurvey('hero/a', storage).subscribe((marks) => expect(marks).toEqual([mark]))();
		openRiverSurvey('hero/b', storage).subscribe((marks) => expect(marks).toEqual([]))();
		openRiverSurvey(undefined, storage).subscribe((marks) => expect(marks).toEqual([]))();
	});
});
