import type { Lesson, Measurements, ChartOptions } from '#lib/types';
import { pairedReadings } from './charts';

export type SavedExperiment = Measurements & {
	child_profile_id: string;
	lesson_id: string;
	content_version: number;
};

export function experimentBook(
	heroId: string,
	lessons: Pick<Lesson, 'id' | 'title' | 'blocks' | 'content_version'>[],
	entries: SavedExperiment[]
) {
	const byId = new Map(lessons.map((l) => [l.id, l]));
	return entries
		.flatMap((row) => {
			const lesson = byId.get(row.lesson_id);
			if (
				!lesson ||
				row.child_profile_id !== heroId ||
				lesson.content_version !== row.content_version ||
				!row.readings.some((v) => v !== null)
			)
				return [];
			const index = lesson.blocks.findIndex((b) => b.id === row.block_id);
			const step = lesson.blocks[index];
			if (!step || step.type !== 'reflection' || step.unit === 'off') return [];
			const pairs = pairedReadings(row.readings, step.unit, step);
			const values = pairs.reduce((n, p) => n + Number(p.a !== null) + Number(p.b !== null), 0);
			const matched = pairs.filter((p) => p.a !== null && p.b !== null);
			const mean = (key: 'a' | 'b' | 'gap') =>
				matched.length ? matched.reduce((n, p) => n + p[key]!, 0) / matched.length : null;
			const options: ChartOptions = { labelA: step.labelA, labelB: step.labelB, chart: step.chart };
			return [
				{
					id: lesson.id,
					block: step.id,
					title: lesson.title,
					index,
					unit: step.unit,
					options,
					pairs,
					values,
					complete: matched.length,
					meanA: mean('a'),
					meanB: mean('b'),
					gap: mean('gap')
				}
			];
		})
		.sort((a, b) => a.title.localeCompare(b.title) || a.index - b.index);
}
