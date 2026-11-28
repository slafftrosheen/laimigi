type Point = readonly [column: number, row: number];

const charts: { size: number; routes: Point[][] }[] = [
	{
		size: 4,
		routes: [
			[
				[1, 3],
				[3, 2],
				[2, 0],
				[0, 1]
			],
			[
				[3, 1],
				[1, 0],
				[0, 2],
				[2, 3]
			]
		]
	},
	{
		size: 5,
		routes: [
			[
				[0, 3],
				[3, 1],
				[1, 0],
				[4, 2],
				[2, 4]
			],
			[
				[3, 4],
				[0, 2],
				[2, 0],
				[4, 3],
				[1, 1]
			]
		]
	}
];

export const skyColumns = ['A', 'B', 'C', 'D', 'E'];

export function skyCoordinate([column, row]: Point) {
	return skyColumns[column] + (row + 1);
}

export function skyChart(level: number, round: number) {
	const { size, routes } = charts[level === 2 ? 1 : 0];
	const route = routes[round % routes.length].map(
		([column, row]): Point => [
			round & 2 ? size - 1 - column : column,
			round & 4 ? size - 1 - row : row
		]
	);
	return { size, route };
}

export function skyBearing(from: Point, to: Point) {
	const east = to[0] - from[0];
	const south = to[1] - from[1];
	return [
		{ direction: east > 0 ? 'east' : 'west', amount: Math.abs(east), arrow: east > 0 ? '→' : '←' },
		{
			direction: south > 0 ? 'south' : 'north',
			amount: Math.abs(south),
			arrow: south > 0 ? '↓' : '↑'
		}
	] as const;
}

const singleRules = [
	{ factor: 1, offset: 4 },
	{ factor: 2, offset: 0 },
	{ factor: 1, offset: 7 },
	{ factor: 3, offset: 0 }
];
const doubleRules = [
	{ factor: 2, offset: 3 },
	{ factor: 3, offset: -2 },
	{ factor: 3, offset: 4 },
	{ factor: 2, offset: -1 }
];

export function numberPress(level: number, round: number) {
	const advanced = level === 2;
	const rules = advanced ? doubleRules : singleRules;
	const { factor, offset } = rules[round % rules.length];
	const shift = round % 3;
	const readout = (input: number) => ({
		input: input + shift,
		output: (input + shift) * factor + offset
	});
	const samples = (advanced ? [2, 5, 6] : [2, 5, 8]).map(readout);
	const tests = (advanced ? [8, 10, 12] : [11, 6, 14]).map(readout);
	return {
		factor,
		offset,
		samples,
		tests: tests.map(({ input, output }, index) => ({
			input,
			output,
			inverse: index === 1,
			answer: index === 1 ? input : output
		}))
	};
}
