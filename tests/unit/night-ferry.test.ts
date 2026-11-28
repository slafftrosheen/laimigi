import { describe, expect, it } from 'vitest';
import { AGE_BANDS } from '#lib/types';
import {
	ferryChart,
	ferryHint,
	ferryJourney,
	type FerryDock,
	type FerryMove
} from '#lib/learning/night-ferry';

describe('night ferry crossings', () => {
	it.each(AGE_BANDS)('offers four distinct, solvable crossings for ages %s', (age) => {
		const cards = new Set<string>();
		for (let round = 0; round < 4; round++) {
			const chart = ferryChart(age, round);
			cards.add(JSON.stringify([chart.channels, chart.manifest, chart.startTide]));
			const moves: FerryMove[] = [];
			for (let step = 0; step < 20; step++) {
				const hint = ferryHint(chart, moves);
				if (!hint) break;
				if (hint.kind !== 'move') throw Error('A hint led into a dead end');
				moves.push(hint.move);
			}
			const journey = ferryJourney(chart, moves);
			expect(journey.delivered).toBe(true);
			expect(journey.error).toBeUndefined();
			expect(journey.frames).toHaveLength(moves.length + 1);
			expect(journey.state.collected.slice().sort()).toEqual(chart.manifest.slice().sort());
			if (chart.budget !== null) expect(journey.state.spent).toBeLessThanOrEqual(chart.budget);
			expect(ferryHint(chart, moves)).toBeNull();
			expect(ferryJourney(chart, [...moves, 'reed']).error).toBe('arrived');
		}
		expect(cards.size).toBe(4);
		expect(ferryChart(age, 4)).toEqual(ferryChart(age, 0));
	});

	it('requires the young explorer to visit each pictured buoy in turn', () => {
		const chart = ferryChart('4-6', 0);
		expect(ferryJourney(chart, ['bell']).error).toBe('order');
		expect(ferryJourney(chart, ['heron']).error).toBe('channel');
		expect(ferryJourney(chart, ['wait']).error).toBe('wait');
		expect(ferryJourney(chart, ['reed', 'heron', 'lighthouse']).delivered).toBe(true);
	});

	it('accepts either delivery order if the real channel tolls fit the lantern budget', () => {
		const chart = ferryChart('7-9', 3);
		for (const stops of [
			['heron', 'willow'],
			['willow', 'heron']
		] as const) {
			const result = ferryJourney(chart, ['reed', ...stops, 'lighthouse']);
			expect(result.delivered).toBe(true);
			expect(result.state.collected).toEqual(stops);
			expect(result.state.spent).toBe(6);
		}
		expect(ferryJourney(chart, ['reed', 'heron', 'lighthouse']).error).toBe('unfinished');
		expect(ferryJourney(chart, ['reed', 'heron', 'reed', 'heron']).error).toBe('fuel');
		expect(ferryJourney(chart, ['wait']).error).toBe('wait');
	});

	it('checks the departure signal and advances it once per crossing, including a wait', () => {
		const chart = ferryChart('10-12', 0);
		expect(ferryJourney(chart, ['reed']).error).toBe('tide');
		expect(ferryJourney(chart, ['bell']).error).toBe('tide');
		expect(ferryJourney(chart, ['wait', 'reed', 'heron']).error).toBe('order');
		const result = ferryJourney(chart, ['wait', 'reed', 'willow', 'heron', 'lighthouse']);
		expect(result.delivered).toBe(true);
		expect(result.frames.map((frame) => frame.spent)).toEqual([0, 1, 3, 4, 6, 8]);
		expect(result.frames.map((frame) => frame.tide)).toEqual([
			'low',
			'high',
			'low',
			'high',
			'low',
			'high'
		]);
		expect(result.frames[2].collected).toEqual(['reed']);
		expect(result.state.collected).toEqual(['reed', 'willow', 'heron']);
	});

	it('rewinds only the unusable suffix, including legal detours that leave too little fuel', () => {
		const chart = ferryChart('10-12', 0);
		const detour: FerryMove[] = ['wait', 'bell'];
		expect(ferryJourney(chart, detour).error).toBeUndefined();
		expect(ferryHint(chart, detour)).toEqual({ kind: 'undo', count: 1 });
		expect(ferryHint(chart, ['wait'])).toEqual({ kind: 'move', move: 'reed' });
		const bad: FerryDock[] = ['reed', 'bell'];
		const failure = ferryJourney(chart, bad);
		expect(failure.errorAt).toBe(0);
		expect(failure.state.dock).toBe('greenhouse');
		expect(failure.frames).toHaveLength(1);
		expect(ferryHint(chart, bad)).toEqual({ kind: 'undo', count: 2 });
	});
});
