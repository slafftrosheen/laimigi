import type { AgeBand } from '#lib/types';

export type FerryDock = 'greenhouse' | 'reed' | 'bell' | 'heron' | 'willow' | 'lighthouse';
export type FerryMove = FerryDock | 'wait';
export type FerryTide = 'high' | 'low';
export type FerryError = 'channel' | 'tide' | 'fuel' | 'order' | 'unfinished' | 'wait' | 'arrived';
export type FerryChannel = { a: FerryDock; b: FerryDock; cost: number; tide?: FerryTide };
export type FerryChart = {
	ageBand: AgeBand;
	nodes: { id: FerryDock; x: number; y: number }[];
	channels: FerryChannel[];
	manifest: FerryDock[];
	budget: number | null;
	startTide: FerryTide;
};

export type FerryFrame = {
	dock: FerryDock;
	tide: FerryTide;
	spent: number;
	visited: number;
	collected: FerryDock[];
};
export type FerryJourney = {
	frames: FerryFrame[];
	state: FerryFrame;
	delivered: boolean;
	error?: FerryError;
	errorAt?: number;
};
export type FerryHint = { kind: 'move'; move: FerryMove } | { kind: 'undo'; count: number };

const islands: FerryChart['nodes'] = [
	{ id: 'greenhouse', x: 10, y: 50 },
	{ id: 'reed', x: 34, y: 20 },
	{ id: 'bell', x: 34, y: 80 },
	{ id: 'heron', x: 66, y: 20 },
	{ id: 'willow', x: 66, y: 80 },
	{ id: 'lighthouse', x: 90, y: 50 }
];

const connections: [FerryDock, FerryDock][] = [
	['greenhouse', 'reed'],
	['greenhouse', 'bell'],
	['reed', 'bell'],
	['reed', 'heron'],
	['bell', 'willow'],
	['reed', 'willow'],
	['heron', 'willow'],
	['heron', 'lighthouse'],
	['willow', 'lighthouse']
];

type SailingCard = {
	manifest: FerryDock[];
	costs?: number[];
	budget?: number;
	high?: number[];
	low?: number[];
	startTide?: FerryTide;
};

// Indices in high/low refer to the chart's channels. A gate checks the tide at departure.
const cards: Record<AgeBand, SailingCard[]> = {
	'4-6': [
		{ manifest: ['reed', 'heron'] },
		{ manifest: ['bell', 'willow'] },
		{ manifest: ['reed', 'willow', 'heron'] },
		{ manifest: ['bell', 'reed', 'willow'] }
	],
	'7-9': [
		{ manifest: ['reed', 'willow'], costs: [2, 1, 3, 2, 4, 2, 3, 3, 2], budget: 6 },
		{ manifest: ['heron', 'bell'], costs: [3, 1, 4, 3, 2, 4, 1, 2, 4], budget: 7 },
		{ manifest: ['bell', 'willow', 'reed'], costs: [1, 3, 2, 2, 2, 4, 1, 2, 2], budget: 8 },
		{ manifest: ['willow', 'heron'], costs: [1, 3, 2, 2, 4, 2, 1, 2, 2], budget: 6 }
	],
	'10-12': [
		{
			manifest: ['reed', 'willow', 'heron'],
			costs: [2, 1, 4, 3, 3, 1, 2, 2, 3],
			budget: 8,
			high: [0, 1, 6],
			low: [5, 7]
		},
		{
			manifest: ['bell', 'heron'],
			costs: [1, 2, 3, 3, 2, 3, 2, 1, 3],
			budget: 8,
			high: [4, 7],
			low: [1, 6]
		},
		{
			manifest: ['heron', 'bell', 'willow'],
			costs: [1, 3, 1, 2, 1, 3, 3, 2, 1],
			budget: 10,
			high: [3, 4],
			low: [2, 8],
			startTide: 'high'
		},
		{
			manifest: ['willow', 'reed', 'heron'],
			costs: [3, 1, 3, 2, 1, 2, 3, 1, 2],
			budget: 9,
			high: [1, 5, 7],
			low: [3, 4],
			startTide: 'high'
		}
	]
};

export function ferryChart(ageBand: AgeBand, round: number): FerryChart {
	const deck = cards[ageBand];
	const card = deck[Math.max(0, Math.floor(round)) % deck.length];
	return {
		ageBand,
		nodes: islands,
		channels: connections.map(([a, b], i) => ({
			a,
			b,
			cost: card.costs?.[i] ?? 1,
			tide: card.high?.includes(i) ? 'high' : card.low?.includes(i) ? 'low' : undefined
		})),
		manifest: card.manifest,
		budget: card.budget ?? null,
		startTide: card.startTide ?? 'low'
	};
}

function sail(chart: FerryChart, state: FerryFrame, move: FerryMove): FerryFrame | FerryError {
	if (state.dock === 'lighthouse') return 'arrived';
	const tide = state.tide === 'high' ? 'low' : 'high';
	if (move === 'wait') {
		if (chart.ageBand !== '10-12') return 'wait';
		if (chart.budget !== null && state.spent + 1 > chart.budget) return 'fuel';
		return { ...state, tide, spent: state.spent + 1 };
	}
	const channel = chart.channels.find(
		({ a, b }) => (a === state.dock && b === move) || (b === state.dock && a === move)
	);
	if (!channel) return 'channel';
	if (channel.tide && channel.tide !== state.tide) return 'tide';
	if (chart.budget !== null && state.spent + channel.cost > chart.budget) return 'fuel';
	if (move === 'lighthouse' && state.visited < chart.manifest.length) return 'unfinished';
	const next = chart.manifest[state.visited] ?? 'lighthouse';
	const pickup = chart.manifest.includes(move) && !state.collected.includes(move);
	if ((chart.ageBand === '4-6' || (chart.ageBand === '10-12' && pickup)) && move !== next)
		return 'order';
	const collected = pickup ? [...state.collected, move] : state.collected;
	return {
		dock: move,
		tide,
		spent: state.spent + channel.cost,
		visited: collected.length,
		collected
	};
}

export function ferryJourney(chart: FerryChart, moves: readonly FerryMove[]): FerryJourney {
	let state: FerryFrame = {
		dock: 'greenhouse',
		tide: chart.startTide,
		spent: 0,
		visited: 0,
		collected: []
	};
	const frames = [state];
	for (const [i, move] of moves.entries()) {
		const result = sail(chart, state, move);
		if (typeof result === 'string')
			return { frames, state, delivered: false, error: result, errorAt: i };
		state = result;
		frames.push(state);
	}
	return { frames, state, delivered: state.dock === 'lighthouse' };
}

// Search the least-oil continuation. At the same dock, tide and pickups, a more
// expensive arrival cannot unlock any channel or delivery the cheaper one could not.
function continuation(chart: FerryChart, start: FerryFrame): FerryMove | undefined {
	const frontier: { state: FerryFrame; first?: FerryMove }[] = [{ state: start }];
	const seen = new Set<string>();
	while (frontier.length) {
		frontier.sort((a, b) => b.state.spent - a.state.spent);
		const { state, first } = frontier.pop()!;
		if (state.dock === 'lighthouse') return first;
		const pickups = chart.manifest.map((dock) => Number(state.collected.includes(dock))).join('');
		const key = [state.dock, state.tide, pickups].join('/');
		if (seen.has(key)) continue;
		seen.add(key);
		const moves: FerryMove[] = chart.nodes.map(({ id }) => id);
		if (chart.ageBand === '10-12') moves.push('wait');
		for (const move of moves) {
			const step = sail(chart, state, move);
			if (typeof step !== 'string') frontier.push({ state: step, first: first ?? move });
		}
	}
}

export function ferryHint(chart: FerryChart, moves: readonly FerryMove[]): FerryHint | null {
	const journey = ferryJourney(chart, moves);
	if (journey.delivered) return null;
	for (let i = journey.frames.length - 1; i >= 0; i--) {
		const frame = journey.frames[i];
		const move = continuation(chart, frame);
		if (move !== undefined || frame.dock === 'lighthouse') {
			if (i < moves.length) return { kind: 'undo', count: moves.length - i };
			if (move !== undefined) return { kind: 'move', move };
		}
	}
	return null;
}
