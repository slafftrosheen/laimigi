import { AGE_BANDS, type AgeBand } from '#lib/types';

export const games = ['flight', 'lanterns'] as const;
export type PondGame = (typeof games)[number];
export const pondMarks = AGE_BANDS.flatMap((band) =>
	games.map((game) => `${band}/${game}` as const)
);
export const pondRounds = [0, 1, 2] as const;
export type Round = (typeof pondRounds)[number];

// One trail entry per landing, including the starting position.
export function flightPath(start: number, jumps: number, stride: number) {
	return Array.from({ length: jumps + 1 }, (_, i) => start + i * stride);
}

export function flightGoal(band: AgeBand, index: Round) {
	if (band === '10-12')
		return [
			{ start: 2, via: 5, end: 14 },
			{ start: 3, via: 11, end: 19 },
			{ start: 1, via: 7, end: 16 }
		][index];
	return { start: 0, via: null, end: (band === '4-6' ? [3, 5, 4] : [6, 12, 15])[index] };
}

export function checkFlight(
	path: number[],
	goal: ReturnType<typeof flightGoal>
): 'short' | 'far' | 'miss' | 'win' {
	const end = path[path.length - 1];
	if (end !== goal.end) return end < goal.end ? 'short' : 'far';
	if (goal.via !== null && !path.includes(goal.via)) return 'miss';
	return 'win';
}

export function lanternGoal(band: AgeBand, round: Round) {
	// A question mark is a programmable beat. There can be several solutions.
	const [pattern, loops, total] = (
		{
			'4-6': [
				['101', 1, 2],
				['011', 1, 2],
				['110', 1, 2]
			],
			'7-9': [
				['1??0', 2, 4],
				['?0??', 3, 9],
				['??1?', 3, 6]
			],
			'10-12': [
				['1????', 3, 9],
				['?0???', 4, 8],
				['??0??', 3, 12]
			]
		} as const
	)[band][round];
	return { pattern, loops, total, mirror: band === '10-12' };
}
export function flashSequence(pattern: string, loops: number) {
	let count = 0;
	return Array.from(pattern.repeat(loops), (value) => {
		if (value === '1') count++;
		return count;
	});
}
export function checkLanterns(
	pattern: string,
	goal: ReturnType<typeof lanternGoal>
): 'clue' | 'mirror' | 'win' | 'more' | 'less' {
	if (Array.from(goal.pattern).some((value, i) => value !== '?' && value !== pattern[i]))
		return 'clue';
	if (goal.mirror && pattern !== Array.from(pattern).reverse().join('')) return 'mirror';
	const sum = flashSequence(pattern, goal.loops).at(-1) ?? 0;
	return sum === goal.total ? 'win' : sum < goal.total ? 'more' : 'less';
}
