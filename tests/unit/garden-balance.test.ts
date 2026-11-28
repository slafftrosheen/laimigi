import { describe, expect, it } from 'vitest';
import {
	growthEvidence,
	growthTrial,
	leverTrial,
	moment,
	pouchTrial
} from '#lib/learning/garden-balance';

describe('growth evidence and the branch balance', () => {
	it('separates the fastest growth from the tallest plant in every notebook', () => {
		for (let round = 0; round < 4; round++) {
			const { trays, factor, choices } = growthTrial(1, round);
			const answers = trays.map((tray) => growthEvidence(1, trays, [tray.id], factor));
			const right = answers.findIndex((value) => value !== undefined);
			expect(answers.filter((value) => value !== undefined)).toHaveLength(1);
			expect(trays[right].end).toBeLessThan(Math.max(...trays.map((t) => t.end)));
			expect(new Set(choices).size).toBe(4);
			expect(choices).toContain(answers[right]);
		}
	});

	it('has a unique fair pair and evidence-based numeric conclusion for each experiment', () => {
		for (let round = 0; round < 4; round++) {
			const { trays, factor, choices } = growthTrial(2, round);
			const valid: number[] = [];
			expect(new Set(trays.map((tray) => tray.start)).size).toBe(1);
			for (let i = 0; i < trays.length; i++) {
				for (const other of trays.slice(i + 1)) {
					const value = growthEvidence(2, trays, [trays[i].id, other.id], factor);
					if (value !== undefined) {
						expect(value).toBe(Math.abs(trays[i].end - other.end));
						valid.push(value);
					}
				}
			}
			expect(valid).toHaveLength(1);
			expect(choices).toContain(valid[0]);
			expect(growthEvidence(2, trays, [trays[0].id], factor)).toBeUndefined();
		}
	});

	it('provides a two-weight solution derived from the sealed pouches clue', () => {
		for (let round = 0; round < 4; round++) {
			const { clueTotal, clueWeight, extra, weights, target } = pouchTrial(round);
			expect(new Set(weights).size).toBe(weights.length);
			expect(target).toBe((clueTotal - clueWeight) / 2 + extra);
			expect(weights.some((mass, i) => weights.slice(i + 1).includes(target - mass))).toBe(true);
		}
	});

	it('allows a physically balanced lever with both weights on distinct hooks', () => {
		for (let round = 0; round < 4; round++) {
			const { left, masses } = leverTrial(round);
			const solutions = [];
			for (let a = 1; a <= 4; a++) {
				for (let b = 1; b <= 4; b++) {
					if (a !== b && a * masses[0] + b * masses[1] === moment(left)) solutions.push([a, b]);
				}
			}
			expect(solutions.length).toBeGreaterThan(0);
		}
	});
});
