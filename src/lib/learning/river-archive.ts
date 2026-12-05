import { AGE_BANDS, type AgeBand } from '#lib/types';
import { browserStorage, openJournalMarks, type StampStorage } from './journal-marks';

export const archiveCollection = 'river-archive';
export const archivePieces = ['leaf', 'wave', 'sun', 'compass', 'spark'] as const;
export type ArchivePieceId = (typeof archivePieces)[number];
export type ArchivePoint = readonly [row: number, column: number];
export type ArchivePlacement = { piece: ArchivePieceId; anchor: number; turns: number };
type Piece = { id: ArchivePieceId; shape: ArchivePoint[] };
type Cell = { hole: boolean; mark?: ArchivePieceId };

const layouts: Record<AgeBand, readonly (readonly string[])[]> = {
	'4-6': [
		['aa.', 'abb', 'ccb'],
		['abb', 'aab', 'cc.'],
		['.aa', 'bba', 'bcc']
	],
	'7-9': [
		['aaab', 'acbb', 'ccdb', '.cdd'],
		['aabb', 'acbd', 'accd', 'ccdd'],
		['aa..', 'aabb', 'ccbd', 'ccdd']
	],
	'10-12': [
		['aa.bb', 'aacbb', 'accce', 'ddcee', 'dddee'],
		['..abb', 'aaabb', 'dccbe', 'ddcce', 'dd.ee'],
		['aaabb', 'accbb', 'ac..b', 'dccce', 'ddcee']
	]
};

export interface ArchiveMap {
	columns: number;
	cells: Cell[];
	pieces: Piece[];
	guided: boolean;
	rotatable: boolean;
}

function normalize(points: ArchivePoint[]): ArchivePoint[] {
	const top = Math.min(...points.map(([row]) => row));
	const left = Math.min(...points.map(([, column]) => column));
	return points
		.map(([row, column]): ArchivePoint => [row - top, column - left])
		.sort(([ar, ac], [br, bc]) => ar - br || ac - bc);
}

export function rotateArchivePiece(shape: readonly ArchivePoint[], turns: number): ArchivePoint[] {
	let rotated = [...shape];
	for (let i = 0; i < turns % 4; i += 1) {
		rotated = rotated.map(([row, column]) => [column, -row]);
	}
	return normalize(rotated);
}

export function archiveMap(band: AgeBand, round: number): ArchiveMap {
	const options = layouts[band];
	const layout = options[round % options.length];
	const columns = layout[0].length;
	const sources = layout.join('').split('');
	const guided = band === '4-6';
	const pieces = archivePieces.flatMap((id, index) => {
		const letter = 'abcde'[index];
		const indices = sources.flatMap((value, cell) => (value === letter ? [cell] : []));
		if (!indices.length) return [];
		const points = indices.map((cell): ArchivePoint => [
			Math.floor(cell / columns),
			cell % columns
		]);
		const turns = guided ? 0 : ((index + round) % 3) + 1;
		return [{ id, shape: rotateArchivePiece(points, turns) }];
	});
	const anchors = new Map<number, ArchivePieceId>();
	if (band === '10-12') {
		for (const index of [0, 2, 4]) {
			const matching = sources.flatMap((value, cell) => (value === 'abcde'[index] ? [cell] : []));
			anchors.set(matching[Math.floor(matching.length / 2)], archivePieces[index]);
		}
	}
	const cells = sources.map((value, index): Cell => ({
		hole: value === '.',
		mark: guided ? archivePieces['abcde'.indexOf(value)] : anchors.get(index)
	}));
	return { columns, cells, pieces, guided, rotatable: !guided };
}

export function archiveFootprint(map: ArchiveMap, placement: ArchivePlacement): number[] {
	const { piece, anchor, turns } = placement;
	const geometry = map.pieces.find(({ id }) => id === piece);
	if (
		!geometry ||
		!Number.isInteger(anchor) ||
		!map.cells[anchor] ||
		!Number.isInteger(turns) ||
		turns < 0 ||
		turns > (map.rotatable ? 3 : 0)
	)
		return [];

	const shape = rotateArchivePiece(geometry.shape, turns);
	const [firstRow, firstColumn] = shape[0];
	return shape.map(([row, column]) => {
		const y = Math.floor(anchor / map.columns) + row - firstRow;
		const x = (anchor % map.columns) + column - firstColumn;
		return x < 0 || x >= map.columns || y < 0 ? -1 : y * map.columns + x;
	});
}

export function tryArchivePlacement(
	map: ArchiveMap,
	placements: readonly ArchivePlacement[],
	placement: ArchivePlacement
) {
	const footprint = archiveFootprint(map, placement);
	const occupied = new Set(
		placements
			.filter(({ piece }) => piece !== placement.piece)
			.flatMap((item) => archiveFootprint(map, item))
	);
	if (!footprint.length || footprint.some((index) => !map.cells[index] || map.cells[index].hole))
		return { issue: 'edge' } as const;
	if (footprint.some((index) => occupied.has(index))) return { issue: 'overlap' } as const;
	if (
		footprint.some((index) => map.cells[index].mark && map.cells[index].mark !== placement.piece) ||
		map.cells.some(({ mark }, index) => mark === placement.piece && !footprint.includes(index))
	)
		return { issue: 'mark' } as const;

	return {
		placements: [...placements.filter(({ piece }) => piece !== placement.piece), placement]
	};
}

export function openRiverArchive(heroId?: string | null, storage?: StampStorage | null) {
	return openJournalMarks(archiveCollection, AGE_BANDS, heroId, storage);
}

export function openArchiveDraft(heroId: string | undefined, band: AgeBand) {
	const scope = heroId ? `hero/${encodeURIComponent(heroId)}` : 'guest';
	const key = `laimigi/river-archive-draft/v1/${scope}/${band}`;
	const storage = browserStorage();

	return {
		read(): { round: number; placements: ArchivePlacement[] } | null {
			try {
				const raw = storage?.getItem(key);
				if (!raw) return null;
				const draft = JSON.parse(raw);
				if (
					!draft ||
					!Number.isSafeInteger(draft.round) ||
					draft.round < 0 ||
					!Array.isArray(draft.placements) ||
					draft.placements.length > archivePieces.length
				)
					return null;
				const map = archiveMap(band, draft.round);
				let placements: ArchivePlacement[] = [];
				for (const item of draft.placements) {
					if (!item || placements.some(({ piece }) => piece === item.piece)) return null;
					const result = tryArchivePlacement(map, placements, item);
					if (result.issue) return null;
					placements = result.placements;
				}
				return { round: draft.round, placements };
			} catch {
				return null;
			}
		},
		write(round: number, placements: ArchivePlacement[]) {
			try {
				storage?.setItem(key, JSON.stringify({ round, placements }));
			} catch {
				// The board can still be completed and its mark collected in this visit.
			}
		}
	};
}
