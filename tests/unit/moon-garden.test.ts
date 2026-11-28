import { describe, expect, it } from 'vitest';
import { AGE_BANDS } from '#lib/types';
import { gardenBoard, gardenHint, layGardenTile, routeReady } from '#lib/learning/moon-garden';

describe('moon garden planting trail', () => {
	it('keeps ponds and seedlings clear, forbids jumps and rewinds a laid path', () => {
		const board = gardenBoard('4-6', 0);
		expect(layGardenTile(board, [0], 4).error).toBe('blocked');
		expect(layGardenTile(board, [0, 1, 2, 3], 7).error).toBe('blocked');
		expect(layGardenTile(board, [0], 2).error).toBe('adjacent');
		expect(layGardenTile(board, [0, 1, 2, 6], 1).route).toEqual([0, 1]);
		// Traversal does not wrap between rows or allow planting from afar.
		expect(routeReady(board, [0, 1, 2, 10, 11])).toBe(false);
		expect(routeReady(board, [0, 1, 2, 6, 10, 6, 10, 11])).toBe(false);
	});

	it('requires every bed before reaching the exit and offers a rewind from a dead end', () => {
		const board = gardenBoard('7-9', 0);
		const early = [0, 1, 2, 7, 12, 13, 14];
		expect(layGardenTile(board, early, board.gate).error).toBe('missed');
		expect(gardenHint(gardenBoard('4-6', 0), [0, 1, 2, 3])).toBe(2);
	});

	it.each(AGE_BANDS)('lets the child complete each replay at age %s using the hints', (age) => {
		const layouts = new Set<string>();
		for (let round = 0; round < 8; round++) {
			const board = gardenBoard(age, round);
			layouts.add(board.tiles.join(','));
			let route = [board.start];
			for (let i = 1; i < board.tiles.length && !routeReady(board, route); i++) {
				const next = gardenHint(board, route);
				expect(next).toBeDefined();
				const result = layGardenTile(board, route, next!);
				expect(result.error).toBeUndefined();
				route = result.route;
			}
			expect(routeReady(board, route)).toBe(true);
			expect(gardenHint(board, route)).toBeUndefined();
		}
		expect(layouts.size).toBe(8);
	});
});
