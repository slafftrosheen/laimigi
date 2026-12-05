import { describe, expect, it } from 'vitest';
import { AGE_BANDS } from '#lib/types';
import {
	archiveFootprint,
	archiveMap,
	rotateArchivePiece,
	tryArchivePlacement,
	type ArchiveMap,
	type ArchivePlacement,
	type ArchivePoint
} from '#lib/learning/river-archive';

function solve(map: ArchiveMap, placements: ArchivePlacement[] = []): ArchivePlacement[] | null {
	const piece = map.pieces[placements.length];
	if (!piece) return placements;
	for (let turns = 0; turns < (map.rotatable ? 4 : 1); turns += 1) {
		for (let anchor = 0; anchor < map.cells.length; anchor += 1) {
			const attempt = tryArchivePlacement(map, placements, { piece: piece.id, anchor, turns });
			if (attempt.issue) continue;
			const solved = solve(map, attempt.placements);
			if (solved) return solved;
		}
	}
	return null;
}

describe('River Archive maps', () => {
	it.each(AGE_BANDS)('can fit every part on all three %s maps', (band) => {
		for (let round = 0; round < 3; round += 1) {
			const map = archiveMap(band, round);
			const solved = solve(map);
			expect(solved).not.toBeNull();
			const covered = solved!.flatMap((placement) => archiveFootprint(map, placement));
			expect(covered.toSorted((a, b) => a - b)).toEqual(
				map.cells.flatMap(({ hole }, index) => (hole ? [] : [index]))
			);
		}
	});

	it('rejects holes, overlaps and the wrong symbols while keeping placements intact', () => {
		const atlas = archiveMap('4-6', 0);
		const leaf = { piece: 'leaf', anchor: 0, turns: 0 } as const;
		expect(tryArchivePlacement(atlas, [], leaf)).toEqual({ placements: [leaf] });
		expect(tryArchivePlacement(atlas, [leaf], { piece: 'wave', anchor: 1, turns: 0 })).toEqual({
			issue: 'edge'
		});
		expect(tryArchivePlacement(atlas, [leaf], { piece: 'sun', anchor: 0, turns: 0 })).toEqual({
			issue: 'overlap'
		});
		expect(tryArchivePlacement(atlas, [], { piece: 'sun', anchor: 0, turns: 0 })).toEqual({
			issue: 'mark'
		});
	});

	it('rotates around an occupied square even when the top-left corner is empty', () => {
		const shape = [
			[0, 0],
			[1, 0],
			[1, 1]
		] satisfies ArchivePoint[];
		expect(rotateArchivePiece(shape, 1)).toEqual([
			[0, 0],
			[0, 1],
			[1, 0]
		]);
		const map = archiveMap('7-9', 0);
		const attempt = { piece: 'leaf', anchor: 3, turns: 1 } as const;
		expect(archiveFootprint(map, attempt)).toEqual([3, 5, 6, 7]);
		expect(new Set(archiveFootprint(map, attempt)).size).toBe(map.pieces[0].shape.length);
	});
});
