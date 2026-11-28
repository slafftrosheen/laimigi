export type Tray = {
	id: string;
	start: number;
	end: number;
	light: number;
	water: number;
};

export type Factor = 'light' | 'water';

const rotate = <T>(items: T[], offset: number) => [
	...items.slice(offset % items.length),
	...items.slice(0, offset % items.length)
];

export function growthTrial(level: number, round: number) {
	const variant = round % 4;
	const factor: Factor = round % 2 === 0 ? 'light' : 'water';
	const targetGain = 7 + variant;
	const difference = 4 + variant;
	// The tallest specimen is deliberately a different one from the fastest-growing.
	const baselines = [12 + variant, 4, 8, 6 + variant];
	const gains = level === 1 ? [3, targetGain, 4, 2] : [3, 6, 3 + difference, 5];
	// Only A and C hold the other variable constant. Rotate their display positions on replay.
	const light = factor === 'light' ? [4, 7, 8, 6] : [5, 8, 5, 7];
	const water = factor === 'light' ? [30, 45, 30, 40] : [20, 30, 40, 50];
	const samples = gains.map((gain, i) => {
		const start = level === 1 ? baselines[i] : 5;
		return { start, end: start + gain, light: light[i], water: water[i] };
	});
	const trays: Tray[] = rotate(samples, round).map((sample, i) => ({
		...sample,
		id: String.fromCharCode(65 + i)
	}));
	const answer = level === 1 ? targetGain : difference;
	const choices = rotate([answer + 2, answer - 1, answer, answer + 1], round);
	return { trays, factor, choices };
}

export function growthEvidence(level: number, trays: Tray[], selected: string[], factor: Factor) {
	const sample = trays.filter((tray) => selected.includes(tray.id));
	if (level === 1) {
		if (sample.length !== 1) return undefined;
		const gain = sample[0].end - sample[0].start;
		return trays.every((tray) => tray.end - tray.start <= gain) ? gain : undefined;
	}
	if (sample.length !== 2) return undefined;
	const [a, b] = sample;
	const other: Factor = factor === 'light' ? 'water' : 'light';
	if (a[other] !== b[other] || a[factor] === b[factor]) return undefined;
	return Math.abs(a.end - a.start - (b.end - b.start));
}

export function pouchTrial(round: number) {
	const variant = round % 4;
	const pouch = 8 + variant;
	const extra = 3 + (variant % 2);
	const clueWeight = 4 + variant;
	const weights = rotate([4 + variant, 6 + variant, 7 + (variant % 2), 3, 2], round);
	return { clueWeight, clueTotal: 2 * pouch + clueWeight, extra, target: pouch + extra, weights };
}

export type Load = { mass: number; notch: number };

export function leverTrial(round: number) {
	const trials = [
		{
			left: [
				{ mass: 3, notch: 4 },
				{ mass: 2, notch: 2 }
			],
			masses: [2, 5]
		},
		{
			left: [
				{ mass: 6, notch: 2 },
				{ mass: 2, notch: 3 }
			],
			masses: [3, 4]
		},
		{
			left: [
				{ mass: 6, notch: 3 },
				{ mass: 2, notch: 2 }
			],
			masses: [4, 3]
		},
		{
			left: [
				{ mass: 4, notch: 3 },
				{ mass: 3, notch: 2 }
			],
			masses: [5, 3]
		}
	];
	return trials[round % trials.length];
}

export function moment(loads: readonly Load[]) {
	return loads.reduce((sum, load) => sum + load.mass * load.notch, 0);
}
