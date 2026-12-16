import { fail, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { requireRole } from '#lib/server/auth';
import { readBoundedForm } from '#lib/server/http';
import { collections, stemDraft } from '#lib/server/stem';
import { AGE_BANDS, LOCALES } from '#lib/types';
import { lessonSchema, uuid } from '#lib/validation';
import type { Actions, PageServerLoad } from './$types';

const staff = ['teacher', 'admin', 'root_admin'] as const;
const selection = z.object({
	collection: z.enum(collections).default('classic'),
	locale: z.enum(LOCALES),
	age_band: z.enum(AGE_BANDS)
});

export const load: PageServerLoad = (event) => {
	requireRole(event, staff);
	return {
		tool:
			['grid', 'data', 'balance', 'spinner', 'flight', 'lanterns', 'lift', 'gears'].find(
				(t) => t === event.url.searchParams.get('tool')
			) ?? '',
		band: AGE_BANDS.find((b) => b === event.url.searchParams.get('age_band')) ?? '',
		templates: LOCALES.flatMap((locale) =>
			AGE_BANDS.flatMap((age_band) =>
				collections.map((collection) => {
					const { title, description, blocks } = stemDraft(age_band, locale, collection);
					const first = blocks[0];
					const instrument = blocks.find(
						(b) => b.type === 'reflection' && b.unit && b.unit !== 'off'
					);
					return {
						collection,
						locale,
						age_band,
						title,
						description,
						unit: instrument?.type === 'reflection' ? instrument.unit : undefined,
						materials: first.type === 'reading' ? first.body : '',
						steps: blocks.length
					};
				})
			)
		)
	};
};

export const actions: Actions = {
	default: async (event) => {
		const { supabase } = requireRole(event, staff);
		const input = selection.safeParse(
			Object.fromEntries(await readBoundedForm(event.request, 2000))
		);
		if (!input.success) return fail(400, { error: 'invalid_input' });
		const draft = lessonSchema.parse(
			stemDraft(input.data.age_band, input.data.locale, input.data.collection)
		);
		const { data, error } = await supabase.rpc('save_lesson', {
			p_lesson_id: null,
			p_content: { ...draft, status: 'draft' }
		});
		if (error || !uuid.safeParse(data).success) return fail(400, { error: 'save_failed' });
		redirect(303, `/studio/${data}`);
	}
};
