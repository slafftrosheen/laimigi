import { describe, expect, it } from 'vitest';
import { moorings, planTrail, trailPosition, type MapStop } from '#lib/learning/map-trails';

const stops = Object.keys(moorings) as MapStop[];

describe('painted atlas trails', () => {
	it('reaches every landmark from every door in both directions', () => {
		for (const source of stops) {
			for (const target of stops) {
				const route = planTrail(moorings[source], target);
				expect(trailPosition(route, 0)).toEqual(moorings[source]);
				expect(trailPosition(route, 1)).toEqual(moorings[target]);
				expect(route.total).toBeCloseTo(planTrail(moorings[target], source).total, 6);
			}
		}
	});

	it('turns down a branch mid-walk without jumping back to the previous door', () => {
		const journey = planTrail(moorings.observatory, 'beacon');
		const interruption = trailPosition(journey, 0.46);
		const change = planTrail(interruption, 'library');
		expect(trailPosition(change, 0)).toEqual(interruption);
		expect(trailPosition(change, 1)).toEqual(moorings.library);
		expect(change.points).not.toContainEqual(moorings.observatory);
	});
});
