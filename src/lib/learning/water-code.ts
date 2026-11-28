export type WaterTile = {
	ports: number[];
	kind: 'inlet' | 'bed' | 'pipe' | 'stone';
	initial: number;
};
export type WaterBoard = {
	width: number;
	height: number;
	tiles: WaterTile[];
	inlet: number;
	beds: number[];
};

function neighbour(width: number, height: number, cell: number, dir: number) {
	const x = cell % width,
		y = Math.floor(cell / width);
	if (dir === 0 && y > 0) return cell - width;
	if (dir === 1 && x < width - 1) return cell + 1;
	if (dir === 2 && y < height - 1) return cell + width;
	if (dir === 3 && x > 0) return cell - 1;
	return -1;
}

function reflected(cell: number, width: number, height: number, round: number) {
	const x = cell % width,
		y = Math.floor(cell / width);
	return (round & 2 ? height - y - 1 : y) * width + (round & 1 ? width - x - 1 : x);
}

// Paths share edges at junctions. A correct network must close every pressurised joint.
const smallNetworks = [
	[
		[4, 5, 1, 2, 3],
		[5, 9, 10, 11]
	],
	[
		[8, 9, 5, 6, 7, 3],
		[5, 1, 2]
	]
];
const largeNetworks = [
	[
		[10, 11, 6, 7, 8, 3, 4],
		[7, 12, 17, 18, 19],
		[8, 9, 14]
	],
	[
		[0, 1, 6, 7, 12, 13, 14, 9],
		[6, 11, 16, 15],
		[12, 17, 18, 19]
	]
];

export function waterBoard(level: number, round: number): WaterBoard {
	const advanced = level === 2;
	const width = advanced ? 5 : 4,
		height = advanced ? 4 : 3;
	const patterns = advanced ? largeNetworks : smallNetworks;
	const paths = patterns[round % patterns.length].map((path) =>
		path.map((cell) => reflected(cell, width, height, Math.floor(round / patterns.length)))
	);
	const inlet = paths[0][0],
		beds = paths.map((path) => path[path.length - 1]);
	const connections = Array.from({ length: width * height }, () => new Set<number>());
	for (const path of paths) {
		for (let i = 1; i < path.length; i++) {
			const prev = path[i - 1],
				next = path[i];
			const dir = [0, 1, 2, 3].find((d) => neighbour(width, height, prev, d) === next);
			if (dir === undefined) throw new Error('Non-adjacent pipe tiles');
			connections[prev].add(dir);
			connections[next].add((dir + 2) % 4);
		}
	}
	const tiles = connections.map((directions, cell): WaterTile => {
		const kind =
			cell === inlet ? 'inlet' : beds.includes(cell) ? 'bed' : directions.size ? 'pipe' : 'stone';
		return {
			ports: [...directions].sort(),
			kind,
			initial: kind === 'pipe' ? 1 + ((cell * 5 + Math.floor(cell / 3) + round) % 3) : 0
		};
	});
	return { width, height, tiles, inlet, beds };
}

export function waterPorts(tile: WaterTile, turn: number) {
	return tile.ports.map((side) => (side + turn) % 4);
}

export function pumpSchedule(round: number) {
	const [unit, third] = [
		[3, 3],
		[4, 2],
		[3, 2],
		[2, 4]
	][round % 4];
	return { total: unit * 3 + third, third };
}

export function balancedSupply(
	schedule: ReturnType<typeof pumpSchedule>,
	second: number,
	third: number
) {
	const first = schedule.total - second - third;
	return first > 0 && second === first * 2 && third === schedule.third;
}

export function pressureTest(board: WaterBoard, turns: number[]) {
	const seen = new Set([board.inlet]),
		queue = [board.inlet],
		leaks = new Set<number>();
	for (let i = 0; i < queue.length; i++) {
		const cell = queue[i];
		for (const dir of waterPorts(board.tiles[cell], turns[cell])) {
			const next = neighbour(board.width, board.height, cell, dir);
			if (next < 0 || !waterPorts(board.tiles[next], turns[next]).includes((dir + 2) % 4)) {
				leaks.add(cell);
			} else if (!seen.has(next)) {
				seen.add(next);
				queue.push(next);
			}
		}
	}
	const wetBeds = board.beds.filter((cell) => seen.has(cell)).length;
	return { seen, leaks, wetBeds, solved: wetBeds === board.beds.length && leaks.size === 0 };
}

export type BeetleBoard = {
	width: number;
	height: number;
	start: number;
	desk: number;
	shelves: number[];
	pages: number[];
	slots: number;
};
export type Command = { direction: number; count: number };
const deliveryMaps = [
	['S.#.2', '.#.#.', '1...D', '.##..'],
	['.1..S', '.##.#', '...2.', 'D.#..']
];
const compressionMaps = [
	['S..#.', '##.#.', '1..#.', '.##..', '..2.D'],
	['S...1', '###..', '2....', '.##.#', '....D']
];

export function beetleBoard(level: number, round: number): BeetleBoard {
	const advanced = level === 2;
	const templates = advanced ? compressionMaps : deliveryMaps;
	const layout = templates[round % templates.length],
		width = layout[0].length,
		height = layout.length;
	const transform = (cell: number) =>
		reflected(cell, width, height, Math.floor(round / templates.length));
	const tiles = layout.join('');
	return {
		width,
		height,
		start: transform(tiles.indexOf('S')),
		desk: transform(tiles.indexOf('D')),
		pages: ['1', '2'].map((id) => transform(tiles.indexOf(id))),
		shelves: Array.from(tiles).flatMap((tile, cell) => (tile === '#' ? [transform(cell)] : [])),
		slots: advanced ? (round % 2 ? 8 : 6) : 14
	};
}

export type BeetleFrame = { cell: number; pages: number; command: number };
export type BeetleResult = 'delivered' | 'blocked' | 'order' | 'missing' | 'return' | 'invalid';

export function executeProgram(board: BeetleBoard, program: Command[], repeatAllowed: boolean) {
	const frames: BeetleFrame[] = [{ cell: board.start, pages: 0, command: -1 }];
	let cell = board.start,
		pages = 0;
	function end(result: BeetleResult, stoppedAt = program.length - 1) {
		return { frames, result, stoppedAt };
	}
	if (program.length > board.slots) return end('invalid', board.slots);
	for (const [command, { direction, count }] of program.entries()) {
		if (
			!Number.isInteger(direction) ||
			direction < 0 ||
			direction > 3 ||
			!Number.isInteger(count) ||
			count < 1 ||
			count > (repeatAllowed ? 3 : 1)
		)
			return end('invalid', command);
		for (let i = 0; i < count; i++) {
			const next = neighbour(board.width, board.height, cell, direction);
			if (next < 0 || board.shelves.includes(next)) return end('blocked', command);
			cell = next;
			const page = board.pages.indexOf(cell);
			if (page === pages) pages++;
			frames.push({ cell, pages, command });
			if (page > pages) return end('order', command);
		}
	}
	return end(pages < board.pages.length ? 'missing' : cell === board.desk ? 'delivered' : 'return');
}
