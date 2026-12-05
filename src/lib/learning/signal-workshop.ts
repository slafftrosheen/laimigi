import { AGE_BANDS, type AgeBand } from '#lib/types';
import { openJournalMarks, type StampStorage } from './journal-marks';

export const signals = ['wave', 'leaf', 'sun'] as const;
export type Signal = (typeof signals)[number];
export type SignalClue =
	| { kind: 'slot'; slot: number; signal: Signal }
	| { kind: 'ends' }
	| { kind: 'before'; left: Signal; right: Signal }
	| { kind: 'count'; signal: Signal; count: number }
	| { kind: 'gap'; signal: Signal; between: number };

export interface SignalBlueprint {
	slots: number;
	tray: readonly Signal[];
	clues: SignalClue[];
}

export const SIGNAL_BLUEPRINTS_PER_BAND = 6;

export function signalBlueprint(band: AgeBand, round: number): SignalBlueprint {
	const alternate = round % SIGNAL_BLUEPRINTS_PER_BAND >= signals.length;
	const rotation = round % signals.length;
	const wave = signals[rotation];
	const leaf = signals[(rotation + 1) % signals.length];
	const sun = signals[(rotation + 2) % signals.length];
	const tray = [
		signals[(rotation * 2 + 1) % 3],
		signals[(rotation * 2 + 2) % 3],
		signals[(rotation * 2) % 3]
	];

	if (band === '4-6') {
		return {
			tray,
			slots: 3,
			clues: [
				{ kind: 'slot', slot: 0, signal: wave },
				{ kind: 'slot', slot: 1, signal: alternate ? wave : sun },
				{ kind: 'slot', slot: 2, signal: leaf }
			]
		};
	}
	if (band === '7-9') {
		return {
			tray,
			slots: 4,
			clues: alternate
				? [
						{ kind: 'slot', slot: 3, signal: sun },
						{ kind: 'count', signal: wave, count: 2 },
						{ kind: 'before', left: leaf, right: sun }
					]
				: [
						{ kind: 'slot', slot: 0, signal: wave },
						{ kind: 'ends' },
						{ kind: 'before', left: leaf, right: sun }
					]
		};
	}
	return {
		tray,
		slots: 5,
		clues: alternate
			? [
					{ kind: 'count', signal: wave, count: 2 },
					{ kind: 'count', signal: leaf, count: 2 },
					{ kind: 'gap', signal: wave, between: 2 },
					{ kind: 'before', left: leaf, right: sun },
					{ kind: 'before', left: leaf, right: wave }
				]
			: [
					{ kind: 'slot', slot: 2, signal: sun },
					{ kind: 'ends' },
					{ kind: 'count', signal: wave, count: 2 },
					{ kind: 'count', signal: leaf, count: 2 },
					{ kind: 'before', left: wave, right: sun }
				]
	};
}

export function checkSignal(blueprint: SignalBlueprint, board: readonly (Signal | null)[]) {
	if (board.length !== blueprint.slots || board.some((signal) => !signal)) {
		return { status: 'incomplete' } as const;
	}
	const missed = blueprint.clues.findIndex((clue) => {
		switch (clue.kind) {
			case 'slot':
				return board[clue.slot] !== clue.signal;
			case 'ends':
				return board[0] !== board.at(-1);
			case 'before':
				return !board.some((signal, i) => signal === clue.left && board[i + 1] === clue.right);
			case 'count':
				return board.filter((signal) => signal === clue.signal).length !== clue.count;
			case 'gap':
				return !board.some(
					(signal, i) => signal === clue.signal && board[i + clue.between + 1] === clue.signal
				);
		}
	});
	return missed < 0 ? ({ status: 'ready' } as const) : ({ status: 'retry', missed } as const);
}

export function openSignalLog(heroId?: string | null, storage?: StampStorage | null) {
	return openJournalMarks('signal-workshop', AGE_BANDS, heroId, storage);
}
