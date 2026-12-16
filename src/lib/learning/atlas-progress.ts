import { AGE_BANDS, LOCATIONS, type AgeBand } from '#lib/types';
import { fieldMark } from './field-mastery';
import { pondMarks } from './pond';
import { skyMarks, skyProgress, medals } from './sky';
import { questIds, questRoute, quests } from './quests';
import { riverChapters, riverExpedition } from './river-expedition';
import { archiveCollection } from './river-archive';
import { rangerCollection, rangerMark, rangerMarks, rangerRoles } from './ranger-camp';
import { mailCollection, mailMark, mailMarks, mailPosts } from './mail-run';
import { surveyCollection, surveyMark, surveyMarks, surveyRounds } from './river-survey';

export const atlasMarks = [
	...skyMarks.map((mark) => `sky-harbour/${mark}` as const),
	...pondMarks.map((mark) => `firefly-pond/${mark}` as const),
	...LOCATIONS.map((place) => `field-journal/${place}` as const),
	...LOCATIONS.flatMap((place) =>
		AGE_BANDS.map((band) => `field-mastery/${fieldMark(place, band)}` as const)
	),
	...questIds.map((id) => `${quests[id].collection}/${quests[id].mark}` as const),
	...AGE_BANDS.map((band) => `night-crossing/${band}` as const),
	...AGE_BANDS.map((band) => `signal-workshop/${band}` as const),
	...AGE_BANDS.map((band) => `${archiveCollection}/${band}` as const),
	...rangerMarks.map((mark) => `${rangerCollection}/${mark}` as const),
	...mailMarks.map((mark) => `${mailCollection}/${mark}` as const),
	...surveyMarks.map((mark) => `${surveyCollection}/${mark}` as const)
] as const;

export type AtlasMark = (typeof atlasMarks)[number];
export type SavedAtlasMark = { child_profile_id: string; mark: AtlasMark };

const catalog = new Set<string>(atlasMarks);

export function isAtlasMark(value: unknown): value is AtlasMark {
	return typeof value === 'string' && catalog.has(value);
}

export function parseAtlasMarks(input: unknown): AtlasMark[] | null {
	if (!Array.isArray(input) || input.length > atlasMarks.length || !input.every(isAtlasMark)) {
		return null;
	}
	return [...new Set(input)];
}

export function summarizeAtlas(marks: readonly AtlasMark[], band: AgeBand) {
	const collected = new Set(marks);
	const stamps = LOCATIONS.filter((place) => collected.has(`field-journal/${place}`));
	const routes = {
		beacon: questRoute('beacon', stamps),
		'moon-garden': questRoute('moon-garden', stamps)
	};
	const journey = riverExpedition(
		routes,
		{
			beacon: routes.beacon.ready && collected.has('river-beacon/lit'),
			'moon-garden': routes['moon-garden'].ready && collected.has('moon-garden/bloomed')
		},
		{
			sailed: collected.has(`night-crossing/${band}`),
			signalled: collected.has(`signal-workshop/${band}`),
			archived: collected.has(`${archiveCollection}/${band}`)
		}
	);
	const { lift, gears } = skyProgress(band, (key) => collected.has(`sky-harbour/${key}`));
	const stations = LOCATIONS.filter((place) =>
		collected.has(`field-mastery/${fieldMark(place, band)}`)
	).length;
	const flight = collected.has(`firefly-pond/${band}/flight`),
		lanterns = collected.has(`firefly-pond/${band}/lanterns`);
	const cabinet = medals(flight, lanterns, lift.length, gears.length, stations);
	return {
		stations,
		pond: Number(flight) + Number(lanterns),
		lift: lift.length,
		gears: gears.length,
		medals: cabinet.filter((m) => m.count === m.target).length,
		totalStations: LOCATIONS.length,
		chapters: journey.completed,
		totalChapters: riverChapters.length,
		patches: rangerRoles.filter((role) =>
			collected.has(`${rangerCollection}/${rangerMark(band, role)}`)
		).length,
		totalPatches: rangerRoles.length,
		postStamps: mailPosts.filter((post) =>
			collected.has(`${mailCollection}/${mailMark(band, post)}`)
		).length,
		seals: mailPosts.filter((post) =>
			collected.has(`${mailCollection}/${mailMark(band, post, true)}`)
		).length,
		totalPosts: mailPosts.length,
		surveys: surveyRounds.filter((round) =>
			collected.has(`${surveyCollection}/${surveyMark(band, round)}`)
		).length,
		totalSurveys: surveyRounds.length
	};
}
