import { AGE_BANDS, type AgeBand } from '#lib/types';

export const mailPosts = ['reed', 'mist', 'arch', 'orchard', 'stars'] as const;
export type MailPost = (typeof mailPosts)[number];
export const gear = ['pole', 'lantern', 'mast', 'line', 'chart'] as const;
export type Gear = (typeof gear)[number];
export const directions = ['north', 'east', 'south', 'west'] as const;
export type Direction = (typeof directions)[number];
export type Move = { direction: Direction; gear: Gear };
export const mailCollection = 'mail-run';
export function mailMark(band: AgeBand, post: MailPost, precise = false) {
	return precise ? (`${band}/${post}-precise` as const) : (`${band}/${post}` as const);
}
export const mailMarks = AGE_BANDS.flatMap((band) =>
	mailPosts.flatMap((post) => [mailMark(band, post), mailMark(band, post, true)])
);
const routes = {
	'4-6': {
		reed: ['CsP', '##D'],
		mist: ['CfP', '##s', '##D'],
		arch: ['CaP', '##f', 'D.s'],
		orchard: ['rC.', '##D'],
		stars: ['*C.', '##P', '##D']
	},
	'7-9': {
		reed: ['C.sP', '.#.#', 'P#.D'],
		mist: ['Cs.P', '##.f', 'P..D'],
		arch: ['Ca.P', '#.#f', 'P.sD'],
		orchard: ['Cr.P', '.#.#', 's..D'],
		stars: ['PC.*', '.#.#', 'r..D']
	},
	'10-12': {
		reed: ['C.s.P', '##.#.', 'P..#.', '.#P.D'],
		mist: ['C.s.P', '#.#.#', 'P.f.P', '##.#D'],
		arch: ['Ca..P', '#.#.#', 'P.f.P', '##s#D'],
		orchard: ['C.r#P', '.#.#.', 'P.f..', '#.s#D'],
		stars: ['*..#P', '.#r#.', 'PC.a.', '##*#D']
	}
} satisfies Record<AgeBand, Record<MailPost, string[]>>;

export function mailBoard(band: AgeBand, post: MailPost) {
	const rows = routes[band][post];
	const cells = rows.join('');
	const tiles = Array.from(cells);
	return {
		width: rows[0].length,
		cells,
		start: cells.indexOf('C'),
		dock: cells.indexOf('D'),
		parcels: tiles.flatMap((tile, i) => (tile === 'P' || tile === 'r' ? [i] : [])),
		bearings: tiles.flatMap((tile, i) => (tile === '*' ? [i] : []))
	};
}
type Board = ReturnType<typeof mailBoard>;
export const requiredGear: Partial<Record<string, Gear>> = {
	s: 'pole',
	f: 'lantern',
	a: 'mast',
	r: 'line',
	'*': 'chart'
};
const delta = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] } as const;
export function nextCell(board: Board, from: number, direction: Direction) {
	const [dx, dy] = delta[direction];
	const x = (from % board.width) + dx;
	const y = Math.floor(from / board.width) + dy;
	const to = y * board.width + x;
	return x < 0 || x >= board.width || y < 0 || to >= board.cells.length || board.cells[to] === '#'
		? -1
		: to;
}
export type VoyageStatus =
	'shore' | 'equipment' | 'missing' | 'uncharted' | 'unfinished' | 'delivered';
export function sail(board: Board, plan: readonly Move[]) {
	const path = [board.start];
	const parcels = new Set<number>();
	let status: VoyageStatus = 'unfinished';
	let needed: Gear | undefined;
	for (const move of plan) {
		const to = nextCell(board, path[path.length - 1], move.direction);
		if (to < 0) {
			status = 'shore';
			break;
		}
		needed = requiredGear[board.cells[to]];
		if (needed && move.gear !== needed) {
			status = 'equipment';
			break;
		}
		path.push(to);
		if (board.parcels.includes(to)) parcels.add(to);
	}
	if (status === 'unfinished' && path.at(-1) === board.dock) {
		if (parcels.size !== board.parcels.length) status = 'missing';
		else if (board.bearings.some((i) => !path.includes(i))) status = 'uncharted';
		else status = 'delivered';
	}
	return { path, parcels, status, needed };
}

// Track pickups and star sightings separately from position so detours count.
export function shortestDelivery(board: Board) {
	const stops = [...board.parcels, ...board.bearings];
	const goal = (1 << stops.length) - 1;
	const queue = [{ pos: board.start, mask: 0, steps: 0 }];
	const seen = new Set([board.start]);
	for (let i = 0; i < queue.length; i++) {
		const { pos, mask, steps } = queue[i];
		if (pos === board.dock && mask === goal) return steps;
		for (const direction of directions) {
			const next = nextCell(board, pos, direction);
			if (next < 0) continue;
			const stop = stops.indexOf(next);
			const collected = stop < 0 ? mask : mask | (1 << stop);
			const key = collected * board.cells.length + next;
			if (seen.has(key)) continue;
			seen.add(key);
			queue.push({ pos: next, mask: collected, steps: steps + 1 });
		}
	}
	throw new Error('Unreachable mail dock');
}
