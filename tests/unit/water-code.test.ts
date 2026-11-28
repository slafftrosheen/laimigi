import { describe, expect, it } from 'vitest';
import {
	balancedSupply,
	beetleBoard,
	executeProgram,
	pressureTest,
	pumpSchedule,
	waterBoard,
	type BeetleBoard,
	type Command
} from '../../src/lib/learning/water-code';

// Explore the commands a child can actually enter, including the same memory limit.
function shortestDelivery(board: BeetleBoard, repeat: boolean) {
	const queue: Command[][] = [[]];
	const visited = new Set<string>();
	for (let i = 0; i < queue.length; i++) {
		const program = queue[i];
		const outcome = executeProgram(board, program, repeat);
		if (outcome.result === 'delivered') return program;
		if (outcome.result !== 'missing' && outcome.result !== 'return') continue;
		const last = outcome.frames[outcome.frames.length - 1];
		const key = last.cell + '/' + last.pages;
		if (visited.has(key) || program.length >= board.slots) continue;
		visited.add(key);
		for (let direction = 0; direction < 4; direction++) {
			for (let count = 1; count <= (repeat ? 3 : 1); count++)
				queue.push([...program, { direction, count }]);
		}
	}
	return null;
}

describe('workshop hydraulics and library programs', () => {
	it.each([1, 2])('validates every pipe joint across all eight layouts at level %s', (level) => {
		for (let round = 0; round < 8; round++) {
			const board = waterBoard(level, round);
			const aligned = board.tiles.map(() => 0);
			expect(
				pressureTest(
					board,
					board.tiles.map((tile) => tile.initial)
				).solved
			).toBe(false);
			expect(pressureTest(board, aligned).wetBeds).toBe(level + 1);
			expect(pressureTest(board, aligned).solved).toBe(true);
			const joint = board.tiles.findIndex((tile) => tile.ports.length === 3);
			aligned[joint] = 1;
			expect(pressureTest(board, aligned).leaks.size).toBeGreaterThan(0);
			expect(pressureTest(board, aligned).solved).toBe(false);
		}
	});
	it('conserves the pump output and admits exactly one integer valve setting for each schedule', () => {
		for (let round = 0; round < 4; round++) {
			const schedule = pumpSchedule(round);
			const solutions: number[][] = [];
			for (let second = 0; second <= schedule.total; second++) {
				for (let third = 0; third <= schedule.total - second; third++) {
					if (balancedSupply(schedule, second, third)) solutions.push([second, third]);
				}
			}
			expect(solutions).toHaveLength(1);
			expect(solutions[0][1]).toBe(schedule.third);
		}
	});
	it.each([1, 2])('fits every delivery into its memory slots at level %s', (level) => {
		for (let round = 0; round < 8; round++) {
			const board = beetleBoard(level, round);
			const solution = shortestDelivery(board, level === 2);
			expect(solution).not.toBeNull();
			if (solution) expect(solution.length).toBeLessThanOrEqual(board.slots);
			if (level === 2) expect(shortestDelivery(board, false)).toBeNull();
		}
	});
	it('distinguishes missing and out-of-order pages from blocked moves and unfinished returns', () => {
		const board = beetleBoard(1, 0);
		const run = (moves: number[]) =>
			executeProgram(
				board,
				moves.map((direction) => ({ direction, count: 1 })),
				false
			);
		expect(run([0]).result).toBe('blocked');
		expect(run([2, 2, 1]).result).toBe('missing');
		expect(run([2, 2, 1, 1, 1, 1, 0, 0]).result).toBe('return');
		const wrongOrder = { ...board, pages: [board.pages[1], board.pages[0]] };
		const moves = [2, 2].map((direction) => ({ direction, count: 1 }));
		expect(executeProgram(wrongOrder, moves, false).result).toBe('order');
		expect(executeProgram(board, [{ direction: 2, count: 2 }], false).result).toBe('invalid');
	});
});
