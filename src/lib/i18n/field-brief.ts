import type { Locale, WorldLocation } from '#lib/types';
import { skyPatternBrief } from './sky-patterns';
import { waterCodeBrief } from './water-code';
import { gardenBalanceBrief } from './garden-balance';

export function fieldBrief(locale: Locale, station: WorldLocation, level: number) {
	switch (station) {
		case 'observatory':
		case 'school':
			return skyPatternBrief(locale, station, level);
		case 'workshop':
		case 'library':
			return waterCodeBrief(locale, station, level);
		case 'garden':
		case 'tree':
			return gardenBalanceBrief(locale, station, level);
	}
}
