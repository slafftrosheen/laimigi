import { error } from '@sveltejs/kit';
import { requireUser } from '#lib/server/auth';
import { getHero, getFamily, PROGRESS_COLUMNS, BLOCK_PROGRESS_COLUMNS } from '#lib/server/content';
import { uuid } from '#lib/validation';
import { learningReport } from '#lib/learning/report';
import { experimentBook, type SavedExperiment } from '#lib/learning/notebook';
import type { Lesson, BlockProgress, LessonProgress } from '#lib/types';
import type { PageServerLoad } from './$types';

async function pages<T>(
	read: (start: number, end: number) => PromiseLike<{ data: T[] | null; error: unknown }>
) {
	const rows: T[] = [];
	for (let start = 0; ; start += 500) {
		const result = await read(start, start + 499);
		if (result.error || !result.data) error(503, 'database_unavailable');
		rows.push(...result.data);
		if (result.data.length < 500) return rows;
	}
}
export const load: PageServerLoad = async (event) => {
	const { supabase, user } = requireUser(event);
	const id = event.params.heroId;
	if (!uuid.safeParse(id).success) error(404, 'not_found');
	const mode = event.locals.childMode;
	if (mode && mode.heroId !== id) error(403, 'forbidden');
	const hero = await getHero(supabase, id);
	if (!mode && (await getFamily(supabase, user.id)).id !== hero.family_id) error(404, 'not_found');
	const [lessons, progress, steps, entries] = await Promise.all([
		pages<Pick<Lesson, 'id' | 'title' | 'blocks' | 'content_version'>>((a, b) =>
			supabase
				.from('lessons')
				.select('id,title,blocks,content_version')
				.eq('status', 'published')
				.eq('locale', hero.locale)
				.eq('age_band', hero.age_band)
				.order('id')
				.range(a, b)
		),
		pages<LessonProgress>((a, b) =>
			supabase
				.from('lesson_progress')
				.select(PROGRESS_COLUMNS)
				.eq('child_profile_id', id)
				.order('lesson_id')
				.range(a, b)
		),
		pages<BlockProgress>((a, b) =>
			supabase
				.from('lesson_block_progress')
				.select(BLOCK_PROGRESS_COLUMNS)
				.eq('child_profile_id', id)
				.order('lesson_id')
				.order('content_version')
				.order('block_id')
				.range(a, b)
		),
		pages<SavedExperiment>((a, b) =>
			supabase
				.from('lesson_measurements')
				.select('child_profile_id,lesson_id,block_id,content_version,readings,revision')
				.eq('child_profile_id', id)
				.order('lesson_id')
				.order('content_version')
				.order('block_id')
				.range(a, b)
		)
	]);
	return {
		hero: { id, nickname: hero.nickname, avatar: hero.avatar, locale: hero.locale },
		notebook: experimentBook(id, lessons, entries),
		report: learningReport(id, lessons, progress, steps, new Date())
	};
};
