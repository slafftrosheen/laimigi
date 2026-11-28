import { describe, expect, it } from 'vitest';
import { libraryBoard, moveBeetle, pipeFlow } from '#lib/learning/field-puzzles';

describe('field puzzles', () => {
	it('gives each age league a traversable library on the first round and the mirrored replay', () => {
		for (const level of [0, 1, 2]) {
			for (const round of [0, 1]) {
				const board = libraryBoard(level, round);
				const seen = new Set([board.start]);
				let frontier = [board.start];
				for (let depth = 0; depth < 16 && !seen.has(board.goal); depth++) {
					const next: number[] = [];
					for (const cell of frontier) {
						for (let direction = 0; direction < 4; direction++) {
							const neighbor = moveBeetle(board, cell, direction);
							if (neighbor !== null && !seen.has(neighbor)) {
								seen.add(neighbor);
								next.push(neighbor);
							}
						}
					}
					frontier = next;
				}
				expect(seen.has(board.goal)).toBe(true);
				expect(board.shelves.some((cell) => seen.has(cell))).toBe(false);
				expect(moveBeetle(board, board.start, 0)).toBeNull();
				expect(moveBeetle(board, board.start, round === 0 ? 3 : 1)).toBeNull();
			}
		}
	});

	it('only waters the flower when all pipe openings meet, including the outlet', () => {
		for (let layout = 0; layout < 256; layout++) {
			const turns = [0, 2, 4, 6].map((bits) => (layout >> bits) & 3);
			const aligned = turns[0] % 2 === 0 && turns[1] === 0 && turns[2] === 0 && turns[3] % 2 === 0;
			expect(pipeFlow(turns).reached).toBe(aligned);
		}
		expect(pipeFlow([1, 0, 0, 0]).filled).toBe(0);
		expect(pipeFlow([0, 0, 0, 1]).filled).toBe(3);
	});
});
