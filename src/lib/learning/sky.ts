import { AGE_BANDS, LOCATIONS, type AgeBand } from '#lib/types';
export const skyGames = ['lift', 'gears'] as const;
export type SkyGame = (typeof skyGames)[number];
export const rounds = [0, 1, 2] as const;
export type SkyRound = (typeof rounds)[number];
export const skyMarks = AGE_BANDS.flatMap((band) =>
	skyGames.flatMap((game) => rounds.map((i) => `${band}/${game}/${i}` as const))
);

export function cargo(band: AgeBand, i: SkyRound) {
	if (band === '4-6') return { red: 1, blue: 0, target: [2, 4, 5][i], limit: 5 };
	if (band === '7-9') return { red: 2, blue: 3, target: [5, 7, 10][i], limit: 10 };
	return { red: 3, blue: 5, target: [13, 14, 16][i], limit: [3, 4, 4][i] };
}
export function checkLift(goal: ReturnType<typeof cargo>, red: number, blue: number) {
	const value = goal.red * red + goal.blue * blue;
	const outcome =
		red + blue > goal.limit
			? 'limit'
			: value < goal.target
				? 'low'
				: value > goal.target
					? 'high'
					: 'win';
	return { value, outcome } as const;
}
export function wheelGoal(band: AgeBand, i: SkyRound) {
	return {
		turns: { '4-6': [2, 4, 3], '7-9': [6, 8, 9], '10-12': [6, 12, 15] }[band][i],
		clockwise: band === '10-12' && i !== 1
	};
}
// The driven wheel has eight teeth. An intermediate wheel reverses the output direction only.
export function checkGears(
	goal: ReturnType<typeof wheelGoal>,
	turns: number,
	teeth: number,
	idler: boolean
) {
	const value = (turns * teeth) / 8;
	const outcome =
		value < goal.turns
			? 'few'
			: value > goal.turns
				? 'many'
				: idler !== goal.clockwise
					? 'reverse'
					: 'win';
	return { value, outcome } as const;
}

export function skyProgress(band: AgeBand, seen: (key: (typeof skyMarks)[number]) => boolean) {
	const complete = (game: SkyGame) => rounds.filter((i) => seen(`${band}/${game}/${i}`));
	return { lift: complete('lift'), gears: complete('gears') };
}
export function medals(
	flight: boolean,
	lanterns: boolean,
	lift: number,
	gears: number,
	stations: number
) {
	const goals = [
		{ id: 'flight', count: Number(flight), target: 1 },
		{ id: 'lanterns', count: Number(lanterns), target: 1 },
		{ id: 'lift', count: lift, target: 3 },
		{ id: 'gears', count: gears, target: 3 },
		{ id: 'oak', count: stations, target: LOCATIONS.length }
	] as const;
	const count = goals.filter((g) => g.count === g.target).length;
	return [...goals, { id: 'cup', count, target: goals.length } as const];
}
