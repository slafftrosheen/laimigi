import { describe, expect, it } from 'vitest';
import { AGE_BANDS } from '#lib/types';
import { canStep, landmarks, rangerRoles, rangerTrail } from '#lib/learning/ranger-camp';

describe('ranger patrols', () => {
	for (const [index, band] of AGE_BANDS.entries()) {
		it(`has reachable equipment stops and a return trail for every ${band} assignment`, () => {
			for (const role of rangerRoles) {
				const { cells, width, stops } = rangerTrail(band, role);
				expect(stops[0]).toBe(role);
				expect(new Set(stops).size).toBe(index + 1);
				expect(cells[0]).toBe('C');
				const reachable = new Set([0]);
				for (const from of reachable) {
					for (const to of [from - 1, from + 1, from - width, from + width]) {
						if (canStep(cells, width, from, to)) reachable.add(to);
					}
				}
				for (const stop of stops) expect(reachable.has(cells.indexOf(landmarks[stop]))).toBe(true);
				expect(canStep(cells, width, width - 1, width)).toBe(false);
				expect(canStep(cells, width, 0, cells.indexOf('~'))).toBe(false);
			}
		});
	}
});
