import type { HeroReward, Lesson, LessonProgress, TrialUnit, TrialOptions } from '#lib/types';
import { spinSummary, wheels } from './spinner';
import { gridPattern, gridValue, isGrid } from './grid';
import { balancePattern, moment } from './balance';

export function pairedReadings(
	readings: (number | string | undefined | null)[],
	unit?: TrialUnit,
	options: TrialOptions = {}
) {
	const numeric = readings.map((value, i) => {
		if (unit === 'spinner') {
			const { suns, size } = wheels(options);
			const { count, hits } = spinSummary(value, suns[i < readings.length / 2 ? 0 : 1]);
			return count === size ? hits : null;
		}
		if (unit === 'balance')
			return typeof value === 'string' && balancePattern.test(value) ? moment(value) : null;
		if (isGrid(unit))
			return typeof value === 'string' && gridPattern.test(value) ? gridValue(value, unit) : null;
		if (
			typeof value !== 'number' ||
			!Number.isFinite(value) ||
			value < 0 ||
			value > 9999 ||
			(unit === 'count' && !Number.isInteger(value))
		)
			return null;
		return value;
	});
	const half = numeric.length / 2;
	return numeric.slice(0, half).map((a, i) => {
		const b = numeric[i + half];
		const gap =
			a === null || b === null
				? null
				: Math.abs(Math.round(a * 1000) - Math.round(b * 1000)) / 1000;
		return { a, b, gap };
	});
}

// Use the portal's local dates for both server rendering and the browser.
// Only days with new awards appear, even if a revision is completed again.
export function rewardDays(rewards: HeroReward[], heroId: string) {
	const calendar = new Intl.DateTimeFormat('sv-SE', {
		timeZone: 'Europe/Riga',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit'
	});
	const seen = new Set<string>();
	const days = new Map<string, number>();
	for (const award of rewards) {
		if (award.child_profile_id !== heroId || seen.has(award.lesson_id)) continue;
		const time = Date.parse(award.earned_at);
		if (!Number.isFinite(time)) continue;
		seen.add(award.lesson_id);
		const date = calendar.format(time);
		days.set(date, (days.get(date) ?? 0) + 1);
	}
	return [...days.keys()]
		.sort()
		.slice(-7)
		.map((date) => ({ date, count: days.get(date)! }));
}

export function lessonSteps(lessons: Lesson[], progress: LessonProgress[], heroId: string) {
	const byId = new Map(
		progress.filter((p) => p.child_profile_id === heroId).map((p) => [p.lesson_id, p])
	);
	return lessons
		.flatMap((lesson) => {
			const p = byId.get(lesson.id);
			if (!p || p.content_version !== lesson.content_version || !lesson.blocks.length) return [];
			const total = lesson.blocks.length;
			return [
				{
					id: lesson.id,
					title: lesson.title,
					done: Math.max(0, Math.min(p.last_step, total)),
					total,
					updated: p.updated_at
				}
			];
		})
		.sort((a, b) => b.updated.localeCompare(a.updated))
		.slice(0, 5);
}
