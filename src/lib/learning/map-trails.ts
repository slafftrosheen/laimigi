import type { WorldLocation } from '#lib/types';

export type MapStop = WorldLocation | 'beacon' | 'greenhouse' | 'ferry' | 'signal' | 'archive';
export type MapPoint = readonly [number, number];

// Percent coordinates follow the paths, bridges and doors in the 3:2 atlas illustration.
export const moorings: Record<MapStop, MapPoint> = {
	observatory: [29.6, 31.5],
	school: [72.2, 32.5],
	garden: [31.6, 62.8],
	tree: [45.2, 63],
	workshop: [76, 62.6],
	library: [58.6, 91.5],
	beacon: [73, 85.4],
	greenhouse: [27.7, 85.9],
	ferry: [56.2, 24.4],
	signal: [82.2, 77.3],
	archive: [67.8, 88.9]
};

const fork: MapPoint = [52.8, 63.4];
const west: MapPoint = [35.5, 60.1];
const east: MapPoint = [65.5, 57.7];
const schoolLane: readonly MapPoint[] = [
	fork,
	[60.7, 61.5],
	east,
	[70.4, 53],
	[71.6, 43],
	moorings.school
];
const lanes: Record<MapStop, readonly MapPoint[]> = {
	tree: [fork, moorings.tree],
	garden: [fork, moorings.tree, west, moorings.garden],
	greenhouse: [
		fork,
		moorings.tree,
		west,
		moorings.garden,
		[29.5, 67],
		[24.1, 73.7],
		[24.9, 80],
		moorings.greenhouse
	],
	observatory: [fork, moorings.tree, west, [32.8, 53], [31.7, 41], moorings.observatory],
	school: schoolLane,
	ferry: [...schoolLane, [66.7, 27.8], [60.3, 26.8], moorings.ferry],
	workshop: [fork, [60.7, 61.5], east, [71, 59.2], moorings.workshop],
	library: [fork, [61.4, 64.2], [67.5, 71.8], [69.5, 81.8], [66, 87.1], moorings.library],
	beacon: [fork, [61.4, 64.2], [67.5, 71.8], [69.5, 81.8], moorings.beacon],
	signal: [fork, [60.7, 61.5], east, [71, 59.2], moorings.workshop, [77.1, 68], moorings.signal],
	archive: [fork, [61.4, 64.2], [67.5, 71.8], [69.5, 81.8], [66, 87.1], moorings.archive]
};

function distance(a: MapPoint, b: MapPoint) {
	return Math.hypot((b[0] - a[0]) * 1.5, b[1] - a[1]);
}

function sharedPrefix(a: readonly MapPoint[], b: readonly MapPoint[]) {
	let count = 0;
	while (count < a.length && count < b.length && distance(a[count], b[count]) < 0.001) count++;
	return count;
}

function routeLength(points: readonly MapPoint[]) {
	return points.slice(1).reduce((length, point, i) => length + distance(points[i], point), 0);
}

// A new destination can arrive mid-trip. Project the current position onto its lane,
// then leave in the direction with the shorter remaining walk.
export function planTrail(from: MapPoint, to: MapStop) {
	const target = lanes[to];
	let bestGap = Infinity;
	let bestLength = Infinity;
	let points: MapPoint[] = [from, moorings[to]];
	for (const lane of Object.values(lanes)) {
		for (let i = 1; i < lane.length; i++) {
			const a = lane[i - 1],
				b = lane[i];
			const dx = (b[0] - a[0]) * 1.5,
				dy = b[1] - a[1];
			const fraction = Math.max(
				0,
				Math.min(1, ((from[0] - a[0]) * 1.5 * dx + (from[1] - a[1]) * dy) / (dx * dx + dy * dy))
			);
			const nearest: MapPoint = [a[0] + (b[0] - a[0]) * fraction, a[1] + dy * fraction];
			const gap = distance(from, nearest);
			if (gap > bestGap + 0.001) continue;
			for (const end of [i - 1, i]) {
				const prefix = lane.slice(0, end + 1);
				const shared = sharedPrefix(prefix, target);
				const route = [
					from,
					nearest,
					...prefix.slice(shared - 1).reverse(),
					...target.slice(shared)
				];
				const length = routeLength(route);
				if (gap < bestGap - 0.001 || length < bestLength) {
					bestGap = gap;
					bestLength = length;
					points = route.filter((point, j) => !j || distance(point, route[j - 1]) > 0.001);
				}
			}
		}
	}
	points[points.length - 1] = moorings[to];
	const lengths = points.slice(1).map((point, i) => distance(points[i], point));
	return { points, lengths, total: lengths.reduce((sum, n) => sum + n, 0) };
}

export function trailPosition(trail: ReturnType<typeof planTrail>, progress: number): MapPoint {
	if (progress <= 0) return trail.points[0];
	if (progress >= 1) return trail.points[trail.points.length - 1];
	let remaining = Math.max(0, Math.min(1, progress)) * trail.total;
	for (let i = 0; i < trail.lengths.length; i++) {
		const length = trail.lengths[i];
		if (remaining < length) {
			const a = trail.points[i],
				b = trail.points[i + 1];
			return [
				a[0] + ((b[0] - a[0]) * remaining) / length,
				a[1] + ((b[1] - a[1]) * remaining) / length
			];
		}
		remaining -= length;
	}
	return trail.points[trail.points.length - 1];
}
