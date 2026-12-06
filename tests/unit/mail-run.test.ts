import { describe, expect, it } from 'vitest';
import { AGE_BANDS } from '#lib/types';
import {
	directions,
	gear,
	mailBoard,
	mailPosts,
	mailMark,
	mailMarks,
	nextCell,
	requiredGear,
	sail,
	shortestDelivery,
	type Move
} from '#lib/learning/mail-run';
import { isAtlasMark } from '#lib/learning/atlas-progress';

describe('mail charts', () => {
	for (const band of AGE_BANDS)
		for (const [level, post] of mailPosts.entries()) {
			it(`${band} / ${post} can be delivered with earned equipment`, () => {
				const board = mailBoard(band, post);
				const target = shortestDelivery(board);
				expect(target).toBeGreaterThan(1);
				expect(target).toBeLessThan(64);
				expect(board.parcels.length).toBe(AGE_BANDS.indexOf(band) + 1);
				for (const tile of board.cells) {
					const tool = requiredGear[tile];
					if (tool) expect(gear.indexOf(tool)).toBeLessThanOrEqual(level);
				}
				expect(isAtlasMark('mail-run/' + mailMark(band, post, true))).toBe(true);
			});
		}
	it('reports the first bad move and can repair a route', () => {
		const board = mailBoard('4-6', 'mist');
		const moves: Move[] = [
			{ direction: 'east', gear: 'pole' },
			{ direction: 'east', gear: 'pole' },
			{ direction: 'south', gear: 'pole' },
			{ direction: 'south', gear: 'pole' }
		];
		expect(sail(board, moves)).toMatchObject({ status: 'equipment', needed: 'lantern', path: [0] });
		moves[0].gear = 'lantern';
		expect(sail(board, moves).status).toBe('delivered');
		expect(shortestDelivery(board)).toBe(moves.length);
		expect(sail(board, [...moves, { direction: 'south', gear: 'pole' }]).status).toBe('shore');
		expect(nextCell(board, 2, 'east')).toBe(-1);
	});
	it('requires every letter, permits detours and registers each award once', () => {
		const board = { cells: 'CPD...', width: 3, start: 0, dock: 2, parcels: [1], bearings: [] };
		const walk = (steps: (typeof directions)[number][]) =>
			sail(
				board,
				steps.map((direction) => ({ direction, gear: 'pole' }))
			);
		expect(walk(['south', 'east', 'east', 'north']).status).toBe('missing');
		expect(walk(['east', 'west', 'east', 'east'])).toMatchObject({ status: 'delivered' });
		expect(shortestDelivery(board)).toBe(2);
		expect(new Set(mailMarks).size).toBe(30);
	});
	it('requires the mooring line to pick up pontoon mail', () => {
		const board = mailBoard('4-6', 'orchard');
		expect(sail(board, [{ direction: 'west', gear: 'pole' }])).toMatchObject({
			status: 'equipment',
			needed: 'line'
		});
		expect(sail(board, [{ direction: 'west', gear: 'line' }]).parcels.size).toBe(1);
	});
	it('counts star sightings in the shortest course and in the delivery result', () => {
		const board = mailBoard('4-6', 'stars');
		const home: Move[] = [
			{ direction: 'east', gear: 'pole' },
			{ direction: 'south', gear: 'pole' },
			{ direction: 'south', gear: 'pole' }
		];
		expect(sail(board, home).status).toBe('uncharted');
		expect(sail(board, [{ direction: 'west', gear: 'mast' }]).needed).toBe('chart');
		const voyage: Move[] = [
			{ direction: 'west', gear: 'chart' },
			{ direction: 'east', gear: 'chart' },
			...home
		];
		expect(sail(board, voyage).status).toBe('delivered');
		expect(shortestDelivery(board)).toBe(voyage.length);
	});
});
