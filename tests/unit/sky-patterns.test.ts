import { describe, expect, it } from 'vitest';
import { numberPress, skyBearing, skyChart, skyCoordinate } from '#lib/learning/sky-patterns';

describe('observatory surveys', () => {
	it.each([1, 2])('provides eight different in-bounds drawings for level %s', (level) => {
		const drawings = new Set<string>();
		for (let round = 0; round < 8; round++) {
			const { size, route } = skyChart(level, round);
			const sightings = route.map(skyCoordinate);
			expect(new Set(sightings).size).toBe(level === 1 ? 4 : 5);
			for (const [x, y] of route) {
				expect(x).toBeGreaterThanOrEqual(0);
				expect(x).toBeLessThan(size);
				expect(y).toBeGreaterThanOrEqual(0);
				expect(y).toBeLessThan(size);
			}
			drawings.add(sightings.join(' '));
			for (let step = 1; step < route.length; step++) {
				const [lastX, lastY] = route[step - 1];
				const [horizontal, vertical] = skyBearing(route[step - 1], route[step]);
				expect(horizontal.amount).toBeGreaterThan(0);
				expect(vertical.amount).toBeGreaterThan(0);
				expect([
					lastX + horizontal.amount * (horizontal.direction === 'east' ? 1 : -1),
					lastY + vertical.amount * (vertical.direction === 'south' ? 1 : -1)
				]).toEqual(route[step]);
			}
		}
		expect(drawings.size).toBe(8);
	});
});

describe('number press', () => {
	it.each([1, 2])(
		'gives sufficient distinct examples and a reversible new reading at level %s',
		(level) => {
			const challenges = new Set<string>();
			for (let round = 0; round < 12; round++) {
				const { samples, tests, factor, offset } = numberPress(level, round);
				challenges.add(JSON.stringify(samples));
				expect(tests.map((test) => test.inverse)).toEqual([false, true, false]);
				const [a, b] = samples;
				const inferredFactor = (b.output - a.output) / (b.input - a.input);
				expect(inferredFactor).toBe(factor);
				expect(a.output - a.input * inferredFactor).toBe(offset);
				for (const reading of tests) {
					expect(samples.some((sample) => sample.input === reading.input)).toBe(false);
					expect(reading.input * factor + offset).toBe(reading.output);
					expect(reading.answer).toBe(
						reading.inverse ? (reading.output - offset) / factor : reading.output
					);
				}
				expect(level === 1 ? factor === 1 || offset === 0 : factor > 1 && offset !== 0).toBe(true);
			}
			expect(challenges.size).toBe(12);
		}
	);
});
