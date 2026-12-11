import { AGE_BANDS, type AgeBand } from '#lib/types';
import { browserStorage, openJournalMarks, type StampStorage } from './journal-marks';

export const surveyRounds = [0, 1, 2] as const;
export type SurveyRound = (typeof surveyRounds)[number];
export const surveySites = ['reeds', 'bend', 'island'] as const;
export type SurveySite = (typeof surveySites)[number];
type Animal = 'frog' | 'duck' | 'dragonfly';
type SiteReadings<T> = Record<SurveySite, readonly T[]>;
type Reading = { count: number; minutes: number };
type Survey =
	| { type: 'count'; animal: Animal; target: number; sites: SiteReadings<number> }
	| {
			type: 'change';
			animal: Animal;
			goal: 'rise' | 'steady' | 'fall';
			sites: SiteReadings<number>;
	  }
	| {
			type: 'evidence';
			animal: Animal;
			goal: 'double' | 'half' | 'equal';
			sites: SiteReadings<Reading>;
	  };

function sites<T>(reeds: readonly T[], bend: readonly T[], island: readonly T[]): SiteReadings<T> {
	return { reeds, bend, island };
}

function readings(...visits: [number, number][]): Reading[] {
	return visits.map(([count, minutes]) => ({ count, minutes }));
}

const surveys: Record<AgeBand, readonly [Survey, Survey, Survey]> = {
	'4-6': [
		{ type: 'count', animal: 'frog', target: 3, sites: sites([5], [3], [2]) },
		{ type: 'count', animal: 'duck', target: 4, sites: sites([4], [2], [6]) },
		{ type: 'count', animal: 'dragonfly', target: 2, sites: sites([3], [5], [2]) }
	],
	'7-9': [
		{ type: 'change', animal: 'frog', goal: 'rise', sites: sites([3, 5], [1, 6], [6, 8]) },
		{ type: 'change', animal: 'dragonfly', goal: 'steady', sites: sites([4, 4], [4, 6], [7, 4]) },
		{ type: 'change', animal: 'duck', goal: 'fall', sites: sites([4, 3], [5, 6], [9, 4]) }
	],
	'10-12': [
		{
			type: 'evidence',
			animal: 'dragonfly',
			goal: 'double',
			sites: sites(
				readings([2, 10], [4, 5], [5, 10]),
				readings([6, 10], [4, 5], [8, 10]),
				readings([3, 10], [6, 10], [4, 5])
			)
		},
		{
			type: 'evidence',
			animal: 'duck',
			goal: 'half',
			sites: sites(
				readings([4, 5], [8, 10], [4, 10]),
				readings([6, 10], [3, 5], [5, 10]),
				readings([9, 10], [5, 5], [3, 10])
			)
		},
		{
			type: 'evidence',
			animal: 'frog',
			goal: 'equal',
			sites: sites(
				readings([2, 10], [1, 5], [3, 10]),
				readings([4, 10], [3, 5], [4, 10]),
				readings([5, 10], [5, 5], [4, 10])
			)
		}
	]
};

export function riverSurvey(age: AgeBand, round: SurveyRound): Survey {
	return surveys[age][round];
}

export function checkSurvey(
	survey: Survey,
	site: SurveySite | null,
	evidence: readonly number[]
): 'choose' | 'pair' | 'duration' | 'count' | 'change' | 'correct' {
	if (!site || !surveySites.includes(site)) return 'choose';
	if (survey.type === 'count') {
		return survey.sites[site][0] === survey.target ? 'correct' : 'count';
	}
	if (survey.type === 'change') {
		const change = ([before, after]: readonly number[]) => after - before;
		const delta = change(survey.sites[site]);
		const agrees =
			survey.goal === 'steady'
				? delta === 0
				: survey.goal === 'rise'
					? delta > 0 && surveySites.every((key) => delta >= change(survey.sites[key]))
					: delta < 0 && surveySites.every((key) => delta <= change(survey.sites[key]));
		return agrees ? 'correct' : 'change';
	}
	const [first, second] = [...evidence].sort((a, b) => a - b);
	const before = survey.sites[site][first];
	const after = survey.sites[site][second];
	if (evidence.length !== 2 || first === second || !before || !after) return 'pair';
	if (before.minutes !== 10 || after.minutes !== 10) return 'duration';
	const agrees =
		survey.goal === 'double'
			? after.count === before.count * 2
			: survey.goal === 'half'
				? after.count * 2 === before.count
				: after.count === before.count;
	return agrees ? 'correct' : 'change';
}

export function surveyMark(age: AgeBand, round: SurveyRound) {
	return `${age}/${round}` as const;
}

export const surveyCollection = 'river-survey';
export const surveyMarks = AGE_BANDS.flatMap((age) =>
	surveyRounds.map((round) => surveyMark(age, round))
);

export function openRiverSurvey(heroId?: string, storage: StampStorage | null = browserStorage()) {
	return openJournalMarks(surveyCollection, surveyMarks, heroId, storage);
}
