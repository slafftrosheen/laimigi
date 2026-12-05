import { error, json } from '@sveltejs/kit';
import { parseAtlasMarks } from '#lib/learning/atlas-progress';
import { requireUser } from '#lib/server/auth';
import { getAtlasMarks } from '#lib/server/atlas-progress';
import { readBoundedForm } from '#lib/server/http';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async (event) => {
	const { supabase } = requireUser(event);
	const heroId = event.params.heroId;
	if (event.locals.childMode?.heroId !== heroId) error(403, 'forbidden');

	const form = await readBoundedForm(event.request, 4_000);
	const input = form.get('marks');
	const marks = typeof input === 'string' ? parseAtlasMarks(input ? input.split(',') : []) : null;
	if (!marks) error(400, 'invalid_input');
	if (marks.length) {
		const { error: saveError } = await supabase.from('atlas_marks').upsert(
			marks.map((mark) => ({ child_profile_id: heroId, mark })),
			{ onConflict: 'child_profile_id,mark', ignoreDuplicates: true }
		);
		if (saveError) error(503, 'database_unavailable');
	}

	const saved = await getAtlasMarks(supabase, [heroId]);
	if (!saved) error(503, 'database_unavailable');
	return json(saved.map((row) => row.mark));
};
