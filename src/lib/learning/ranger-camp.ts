import { AGE_BANDS, type AgeBand } from '#lib/types';

export const rangerRoles = ['scout', 'keeper', 'botanist'] as const;
export type RangerRole = (typeof rangerRoles)[number];
export const rangerCollection = 'ranger-camp';
export const rangerMark = (band: AgeBand, role: RangerRole) => `${band}/${role}` as const;
export const rangerMarks = AGE_BANDS.flatMap((band) =>
	rangerRoles.map((role) => rangerMark(band, role))
);

const maps = {
	'4-6': ['CS.', '.~K', 'B..'],
	'7-9': ['C.~K', 'S..B', '.~~.', '....'],
	'10-12': ['C..~K', '.~.S.', '..~~.', '~...B', '...~.']
} as const;

export const landmarks = { scout: 'S', keeper: 'K', botanist: 'B' } as const;
export const toolsByRole = { scout: 'compass', keeper: 'lantern', botanist: 'lens' } as const;
export type RangerTool = (typeof toolsByRole)[RangerRole];

export function rangerTrail(band: AgeBand, role: RangerRole) {
	const rows = maps[band];
	const start = rangerRoles.indexOf(role);
	const stops = Array.from(
		{ length: AGE_BANDS.indexOf(band) + 1 },
		(_, i) => rangerRoles[(start + i) % rangerRoles.length]
	);
	return { width: rows[0].length, cells: rows.join(''), stops };
}
export function canStep(cells: string, width: number, from: number, to: number) {
	if (!Number.isInteger(to) || to < 0 || to >= cells.length || cells[to] === '~') return false;
	return (
		Math.abs(Math.floor(from / width) - Math.floor(to / width)) +
			Math.abs((from % width) - (to % width)) ===
		1
	);
}
