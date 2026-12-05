import { describe, expect, it } from 'vitest';
import { AGE_BANDS } from '#lib/types';
import {
	checkSignal,
	openSignalLog,
	SIGNAL_BLUEPRINTS_PER_BAND,
	signalBlueprint,
	signals,
	type Signal
} from '#lib/learning/signal-workshop';

function combinations(size: number): Signal[][] {
	if (size === 0) return [[]];
	return combinations(size - 1).flatMap((prefix) => signals.map((signal) => [...prefix, signal]));
}

describe('signal workshop blueprints', () => {
	it.each(AGE_BANDS)('has one solution in each of six distinct %s blueprints', (band) => {
		const answers = Array.from({ length: SIGNAL_BLUEPRINTS_PER_BAND }, (_, round) => {
			const blueprint = signalBlueprint(band, round);
			const solutions = combinations(blueprint.slots).filter(
				(board) => checkSignal(blueprint, board).status === 'ready'
			);
			expect(solutions).toHaveLength(1);
			return solutions[0].join();
		});
		expect(new Set(answers).size).toBe(SIGNAL_BLUEPRINTS_PER_BAND);
	});

	it('separates unfinished boards from failed clues', () => {
		const blueprint = signalBlueprint('10-12', 0);
		expect(checkSignal(blueprint, ['leaf', 'wave', null])).toEqual({ status: 'incomplete' });
		expect(checkSignal(blueprint, ['leaf', 'wave', 'sun', 'leaf', 'leaf'])).toEqual({
			status: 'retry',
			missed: 2
		});
		expect(checkSignal(blueprint, ['leaf', 'wave', 'sun', 'wave', 'leaf'])).toEqual({
			status: 'ready'
		});
	});

	it('reloads a completed blueprint by hero and age without affecting the guest log', () => {
		const values = new Map<string, string>();
		const storage = {
			getItem: (key: string) => values.get(key) ?? null,
			setItem: (key: string, value: string) => void values.set(key, value)
		};
		const hero = openSignalLog('one', storage);
		hero.mark('7-9');
		hero.mark('7-9');
		expect(values.size).toBe(1);
		openSignalLog('one', storage).subscribe((bands) => expect(bands).toEqual(['7-9']))();
		openSignalLog('two', storage).subscribe((bands) => expect(bands).toEqual([]))();
		openSignalLog(null, storage).subscribe((bands) => expect(bands).toEqual([]))();
	});
});
