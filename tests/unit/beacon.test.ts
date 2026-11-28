import { describe, expect, it } from 'vitest';
import { AGE_BANDS } from '#lib/types';
import { beaconBoard, solveBeacon, traceBeacon } from '#lib/learning/beacon';

describe('river beacon optics', () => {
	it('ends a beam at the wall and draws an aligned beam through both mirrors to the lens', () => {
		const board = beaconBoard('4-6', 0);
		expect(traceBeacon(board, board.initial)).toEqual({
			points: [
				[0.5, 3.5],
				[2.5, 3.5],
				[2.5, 4]
			],
			mirrors: [0],
			direction: 'south',
			lit: false
		});
		expect(traceBeacon(board, 0)).toEqual({
			points: [
				[0.5, 3.5],
				[2.5, 3.5],
				[2.5, 1.5],
				[4.5, 1.5]
			],
			mirrors: [0, 1],
			direction: 'east',
			lit: true
		});
	});

	it.each(AGE_BANDS)(
		'provides a working route and a correct hint from every position at age %s',
		(age) => {
			const openings = new Set<string>();
			for (let round = 0; round < 4; round++) {
				const board = beaconBoard(age, round);
				expect(traceBeacon(board, board.initial).lit).toBe(false);
				openings.add(JSON.stringify([board.emitter, board.receiver, board.mirrors]));
				for (let mask = 0; mask < 1 << board.mirrors.length; mask++) {
					const turns = solveBeacon(board, mask);
					const solved = turns.reduce((current, mirror) => current ^ (1 << mirror), mask);
					expect(traceBeacon(board, solved).lit).toBe(true);
					if (!turns.length) continue;
					expect(solveBeacon(board, mask ^ (1 << turns[0])).length).toBe(turns.length - 1);
				}
			}
			expect(openings.size).toBe(4);
		}
	);
});
