import type { AgeBand } from '#lib/types';

type Cell = readonly [x: number, y: number];
export type Direction = 'north' | 'east' | 'south' | 'west';
export type BeaconBoard = {
	width: number;
	height: number;
	emitter: Cell;
	receiver: Cell;
	heading: Direction;
	mirrors: Cell[];
	initial: number;
};

const boards: Record<AgeBand, BeaconBoard> = {
	'4-6': {
		width: 5,
		height: 4,
		emitter: [0, 3],
		receiver: [4, 1],
		heading: 'east',
		mirrors: [
			[2, 3],
			[2, 1]
		],
		initial: 3
	},
	'7-9': {
		width: 5,
		height: 5,
		emitter: [0, 3],
		receiver: [4, 4],
		heading: 'east',
		mirrors: [
			[3, 3],
			[3, 1],
			[1, 1],
			[1, 4]
		],
		initial: 7
	},
	'10-12': {
		width: 5,
		height: 5,
		emitter: [0, 4],
		receiver: [0, 0],
		heading: 'east',
		mirrors: [
			[4, 4],
			[4, 1],
			[1, 1],
			[1, 3],
			[3, 3],
			[3, 0]
		],
		initial: 21
	}
};

const steps: Record<Direction, Cell> = {
	north: [0, -1],
	east: [1, 0],
	south: [0, 1],
	west: [-1, 0]
};

const rising: Record<Direction, Direction> = {
	north: 'east',
	east: 'north',
	south: 'west',
	west: 'south'
};
const falling: Record<Direction, Direction> = {
	north: 'west',
	east: 'south',
	south: 'east',
	west: 'north'
};

export function beaconBoard(age: AgeBand, round: number): BeaconBoard {
	const board = boards[age];
	const flipX = round % 2 === 1;
	const flipY = Math.floor(round / 2) % 2 === 1;
	const place = ([x, y]: Cell): Cell => [
		flipX ? board.width - 1 - x : x,
		flipY ? board.height - 1 - y : y
	];
	const mask = (1 << board.mirrors.length) - 1;
	return {
		...board,
		emitter: place(board.emitter),
		receiver: place(board.receiver),
		heading: flipX ? 'west' : 'east',
		mirrors: board.mirrors.map(place),
		initial: flipX !== flipY ? board.initial ^ mask : board.initial
	};
}

export type BeamTrace = {
	points: Cell[];
	mirrors: number[];
	lit: boolean;
	direction: Direction;
};

/** Bit i selects a backslash mirror at i; a clear bit selects a slash. Points use cell-centred coordinates. */
export function traceBeacon(board: BeaconBoard, mask: number): BeamTrace {
	let [x, y] = board.emitter;
	let direction = board.heading;
	const points: Cell[] = [[x + 0.5, y + 0.5]];
	const mirrors: number[] = [];
	const seen = new Set<string>();
	for (;;) {
		const state = `${x},${y},${direction}`;
		if (seen.has(state)) return { points, mirrors, direction, lit: false };
		seen.add(state);
		const [dx, dy] = steps[direction];
		const nextX = x + dx;
		const nextY = y + dy;
		if (nextX < 0 || nextX >= board.width || nextY < 0 || nextY >= board.height) {
			points.push([x + 0.5 + dx / 2, y + 0.5 + dy / 2]);
			return { points, mirrors, direction, lit: false };
		}
		x = nextX;
		y = nextY;
		if (x === board.receiver[0] && y === board.receiver[1]) {
			points.push([x + 0.5, y + 0.5]);
			return { points, mirrors, direction, lit: true };
		}
		const mirror = board.mirrors.findIndex(([mx, my]) => mx === x && my === y);
		if (mirror !== -1) {
			mirrors.push(mirror);
			points.push([x + 0.5, y + 0.5]);
			direction = (mask & (1 << mirror) ? falling : rising)[direction];
		}
	}
}

/** Find a shortest solution, ordering its turns along the working light path. At most 64 layouts. */
export function solveBeacon(board: BeaconBoard, mask: number): number[] {
	let shortest: number[] | undefined;
	for (let candidate = 0; candidate < 1 << board.mirrors.length; candidate++) {
		const trace = traceBeacon(board, candidate);
		if (!trace.lit) continue;
		const turns = [...new Set(trace.mirrors)].filter(
			(mirror) => (candidate ^ mask) & (1 << mirror)
		);
		if (!shortest || turns.length < shortest.length) shortest = turns;
	}
	return shortest ?? [];
}
