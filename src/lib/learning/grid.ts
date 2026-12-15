import type { TrialUnit } from '#lib/types';
import type { Messages } from '#lib/i18n/index';

export const SIDE = 6;
export const BLANK = '0'.repeat(SIDE * SIDE);
export const gridPattern = /^[01]{36}$/;
export function isGrid(unit?: TrialUnit): unit is 'tiles' | 'fence' {
	return unit === 'tiles' || unit === 'fence';
}
export function trialLabel(unit: TrialUnit | undefined, m: Messages) {
	if (unit === 'spinner') return m.spinTool;
	if (unit === 'balance') return m.beamTool;
	if (unit === 'tiles') return m.gridArea;
	if (unit === 'fence') return m.gridPerimeter;
	if (unit === 'count') return m.unitCount;
	return unit === 'off' ? m.unitOff : (unit ?? '');
}
export function rectangle(rows: number, columns: number) {
	return ('1'.repeat(columns) + '0'.repeat(SIDE - columns)).repeat(rows).padEnd(SIDE * SIDE, '0');
}
export function toggleSquare(mask: string, index: number) {
	return mask.slice(0, index) + (mask[index] === '1' ? '0' : '1') + mask.slice(index + 1);
}

// A boundary is an edge shared with an empty cell or the outside of the board.
// These four flags drive both the outline and the measurement.
export function edges(mask: string, i: number) {
	return [
		mask[i - SIDE] !== '1',
		i % SIDE === SIDE - 1 || mask[i + 1] !== '1',
		mask[i + SIDE] !== '1',
		i % SIDE === 0 || mask[i - 1] !== '1'
	];
}
export function measureGrid(mask: string) {
	let area = 0,
		perimeter = 0;
	for (let i = 0; i < mask.length; i++) {
		if (mask[i] !== '1') continue;
		area++;
		perimeter += edges(mask, i).filter(Boolean).length;
	}
	return { area, perimeter };
}
export function gridValue(mask: string, unit: TrialUnit | undefined) {
	const stats = measureGrid(mask);
	return unit === 'fence' ? stats.perimeter : stats.area;
}
