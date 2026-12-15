import type { Lesson, BlockProgress, LessonProgress } from '#lib/types';
const calendar = new Intl.DateTimeFormat('sv-SE', {
	timeZone: 'Europe/Riga',
	year: 'numeric',
	month: '2-digit',
	day: '2-digit'
});
const day = 86400000;
export function learningReport(
	heroId: string,
	lessons: Pick<Lesson, 'id' | 'title' | 'blocks' | 'content_version'>[],
	progress: LessonProgress[],
	steps: BlockProgress[],
	now: Date
) {
	const end = Date.parse(calendar.format(now));
	const days = Array.from({ length: 56 }, (_, i) => ({
		date: new Date(end - (55 - i) * day).toISOString().slice(0, 10),
		count: 0,
		lessons: {} as Record<string, number>,
		byType: { reading: {}, reflection: {}, choice: {} } as Record<
			Lesson['blocks'][number]['type'],
			Record<string, number>
		>
	}));
	const byId = new Map(lessons.map((l) => [l.id, l]));
	const current = new Map(
		progress
			.filter(
				(p) =>
					p.child_profile_id === heroId &&
					byId.get(p.lesson_id)?.content_version === p.content_version
			)
			.map((p) => [p.lesson_id, p])
	);
	const kinds = {
		reading: { done: 0, total: 0 },
		choice: { done: 0, total: 0 },
		reflection: { done: 0, total: 0 }
	};
	const saved = new Map<string, Set<string>>();
	for (const step of steps) {
		const lesson = byId.get(step.lesson_id);
		const block = lesson?.blocks.find((b) => b.id === step.block_id);
		if (
			step.child_profile_id !== heroId ||
			!lesson ||
			lesson.content_version !== step.content_version ||
			!block
		)
			continue;
		const ids = saved.get(lesson.id) ?? new Set<string>();
		if (ids.has(step.block_id)) continue;
		ids.add(step.block_id);
		saved.set(lesson.id, ids);
		const index = 55 - (end - Date.parse(calendar.format(new Date(step.completed_at)))) / day;
		const bucket = days[index];
		if (bucket) {
			bucket.count++;
			bucket.lessons[lesson.id] = (bucket.lessons[lesson.id] ?? 0) + 1;
			const counts = bucket.byType[block.type];
			counts[lesson.id] = (counts[lesson.id] ?? 0) + 1;
		}
	}
	let completed = 0,
		started = 0;
	const pending = [];
	for (const lesson of lessons) {
		const ids = saved.get(lesson.id);
		for (const block of lesson.blocks) {
			kinds[block.type].total++;
			if (ids?.has(block.id)) kinds[block.type].done++;
		}
		const p = current.get(lesson.id);
		if (p?.status === 'completed') completed++;
		else if (p || ids) {
			started++;
			pending.push({
				id: lesson.id,
				title: lesson.title,
				done: ids?.size ?? 0,
				total: lesson.blocks.length,
				updated: p?.updated_at ?? ''
			});
		}
	}
	return {
		days,
		kinds,
		completed,
		started,
		total: lessons.length,
		pending: pending.sort((a, b) => b.updated.localeCompare(a.updated)),
		titles: Object.fromEntries(lessons.filter((l) => saved.has(l.id)).map((l) => [l.id, l.title]))
	};
}
export function activityWindow(
	days: ReturnType<typeof learningReport>['days'],
	size: 7 | 28,
	kind: Lesson['blocks'][number]['type'] | 'all' = 'all'
) {
	const filtered =
		kind === 'all'
			? days
			: days.map((d) => {
					const lessons = d.byType[kind];
					return { ...d, lessons, count: Object.values(lessons).reduce((sum, n) => sum + n, 0) };
				});
	const visible = filtered.slice(-size);
	const total = (rows: typeof days) => rows.reduce((sum, d) => sum + d.count, 0);
	return {
		visible,
		total: total(visible),
		previous: total(filtered.slice(-size * 2, -size)),
		active: visible.filter((d) => d.count > 0).length,
		max: Math.max(1, ...visible.map((d) => d.count))
	};
}
