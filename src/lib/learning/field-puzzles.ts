import type { fieldLabels } from '#lib/i18n/field-activities';
import type { Locale } from '#lib/types';

export type PuzzleProps = {
	locale: Locale;
	labels: (typeof fieldLabels)['lv'];
	level: number;
	round: number;
	solved: boolean;
	finish: () => void;
};

// Compass directions run clockwise from north, which is also the tile rotation order.
export const steps = ['↑', '→', '↓', '←'] as const;
const offsets = [
	[0, -1],
	[1, 0],
	[0, 1],
	[-1, 0]
] as const;

export function libraryBoard(level: number, round: number) {
	const width = level + 3;
	const height = level === 0 ? 2 : 3;
	const bottom = width * (height - 1);
	const mirror = round % 2 === 1;
	const cell = (index: number) =>
		mirror ? Math.floor(index / width) * width + width - 1 - (index % width) : index;
	const shelves = level === 0 ? [1] : level === 1 ? [1, 5, 7] : [1, 6, 8, 13];
	return {
		width,
		height,
		start: cell(0),
		goal: cell(level === 0 ? bottom + 2 : width - 1),
		shelves: shelves.map(cell)
	};
}

export function moveBeetle(
	board: ReturnType<typeof libraryBoard>,
	from: number,
	direction: number
) {
	const [dx, dy] = offsets[direction];
	const x = (from % board.width) + dx;
	const y = Math.floor(from / board.width) + dy;
	const to = y * board.width + x;
	return x >= 0 && x < board.width && y >= 0 && y < board.height && !board.shelves.includes(to)
		? to
		: null;
}

export const pipeRoute = [0, 1, 4, 5] as const;
const pipePorts = [
	[3, 1],
	[3, 2],
	[0, 1],
	[3, 1]
] as const;
export function pipeOpenings(index: number, turn: number) {
	return pipePorts[index].map((direction) => (direction + turn) % 4);
}

// The lit part ends at the first tile that does not admit water from upstream.
export function pipeFlow(turns: number[]) {
	let filled = 0;
	for (let i = 0; i < pipeRoute.length; i++) {
		const openings = pipeOpenings(i, turns[i]);
		if (!openings.includes(pipePorts[i][0])) break;
		filled++;
		if (!openings.includes(pipePorts[i][1])) return { filled, reached: false };
	}
	return { filled, reached: filled === pipeRoute.length };
}
