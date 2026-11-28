import type { AgeBand } from '#lib/types';

export type GardenTile = 'path' | 'start' | 'gate' | 'bed' | 'pond' | 'seedling';
export type GardenBoard = {
	width: number;
	height: number;
	tiles: GardenTile[];
	start: number;
	gate: number;
	beds: number[];
};

// Two garden layouts per age band. Later rounds reflect them about the garden axes.
const gardens: Record<AgeBand, string[][]> = {
	'4-6': [
		['S.b.', 'PP.s', 's.bG'],
		['P..G', 'S.b.', '..bP']
	],
	'7-9': [
		['S.b.P', '.s.sG', '..b..', 'P.s.b'],
		['...PG', '.b..b', 'S.P..', '.s.b.']
	],
	'10-12': [
		['S..sG', '.s..b', 'b.P..', 's.b..', '..s.b'],
		['..b.G', '.s..b', 'S.P..', '..b.s', 's..b.']
	]
};

const tileFor: Record<string, GardenTile> = {
	'.': 'path',
	S: 'start',
	G: 'gate',
	b: 'bed',
	P: 'pond',
	s: 'seedling'
};

export function gardenBoard(age: AgeBand, round: number): GardenBoard {
	const rows = gardens[age][round % 2];
	const flipX = Boolean(round & 2);
	const flipY = Boolean(round & 4);
	const tiles = Array.from({ length: rows.length }, (_, y) => {
		const row = [...rows[flipY ? rows.length - y - 1 : y]];
		return (flipX ? row.reverse() : row).map((symbol) => tileFor[symbol]);
	}).flat();
	return {
		width: rows[0].length,
		height: rows.length,
		tiles,
		start: tiles.indexOf('start'),
		gate: tiles.indexOf('gate'),
		beds: tiles.flatMap((tile, index) => (tile === 'bed' ? [index] : []))
	};
}

export function gardenNeighbours(board: GardenBoard, cell: number) {
	const x = cell % board.width;
	const y = Math.floor(cell / board.width);
	return [
		...(x < board.width - 1 ? [cell + 1] : []),
		...(y < board.height - 1 ? [cell + board.width] : []),
		...(x > 0 ? [cell - 1] : []),
		...(y > 0 ? [cell - board.width] : [])
	];
}

export type GardenError = 'blocked' | 'adjacent' | 'missed';

export function layGardenTile(
	board: GardenBoard,
	route: number[],
	cell: number
): {
	route: number[];
	error?: GardenError;
} {
	// Returning to a previously laid tile rolls up the route beyond it.
	const earlier = route.indexOf(cell);
	if (earlier !== -1) return { route: route.slice(0, earlier + 1) };
	const tile = board.tiles[cell];
	if (!tile || tile === 'pond' || tile === 'seedling') return { route, error: 'blocked' };
	const last = route[route.length - 1];
	if (last === board.gate || !gardenNeighbours(board, last).includes(cell))
		return { route, error: 'adjacent' };
	if (cell === board.gate && board.beds.some((bed) => !route.includes(bed)))
		return { route, error: 'missed' };
	return { route: [...route, cell] };
}

export function routeReady(board: GardenBoard, route: readonly number[]) {
	if (
		route[0] !== board.start ||
		route[route.length - 1] !== board.gate ||
		new Set(route).size !== route.length
	)
		return false;
	return (
		board.beds.every((bed) => route.includes(bed)) &&
		route.every((cell, i) => {
			const tile = board.tiles[cell];
			return (
				tile &&
				tile !== 'pond' &&
				tile !== 'seedling' &&
				(i === 0 || gardenNeighbours(board, route[i - 1]).includes(cell))
			);
		})
	);
}

// A hint extends the child's own route if possible. If it is a dead end,
// it points to the nearest earlier tile from which the garden can still be completed.
export function gardenHint(board: GardenBoard, route: number[]): number | undefined {
	function findNext(prefix: number[]): number | undefined {
		for (const cell of gardenNeighbours(board, prefix[prefix.length - 1])) {
			if (prefix.includes(cell)) continue;
			const step = layGardenTile(board, prefix, cell);
			if (step.error) continue;
			if (cell === board.gate || findNext(step.route) !== undefined) return cell;
		}
		return undefined;
	}
	if (routeReady(board, route)) return undefined;
	for (let length = route.length; length > 0; length--) {
		const next = findNext(route.slice(0, length));
		if (next !== undefined) return length === route.length ? next : route[length - 1];
	}
	return undefined;
}
