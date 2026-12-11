import { error } from '@sveltejs/kit';
import { requireRole } from '#lib/server/auth';
import { AGE_BANDS, LOCALES, type AgeBand, type Locale } from '#lib/types';
import type { PageServerLoad } from './$types';

type Counts = { locale: Locale; age_band: AgeBand; published: number; drafts: number };

export const load: PageServerLoad = async (event) => {
	const { supabase, role } = requireRole(event, ['teacher', 'admin', 'root_admin']);
	const { data, error: queryError } = await supabase
		.from('studio_coverage')
		.select('locale,age_band,published,drafts')
		.returns<Counts[]>();
	if (queryError || !data) error(503, 'database_unavailable');
	const languages = LOCALES.map((locale) => ({
		locale,
		groups: AGE_BANDS.map(
			(age_band) =>
				data.find((row) => row.locale === locale && row.age_band === age_band) ?? {
					locale,
					age_band,
					published: 0,
					drafts: 0
				}
		)
	}));
	const groups = languages.flatMap((language) => language.groups);
	return {
		languages,
		ownOnly: role === 'teacher',
		published: groups.reduce((sum, row) => sum + row.published, 0),
		drafts: groups.reduce((sum, row) => sum + row.drafts, 0),
		gaps: groups.filter((row) => row.published === 0).length,
		total: groups.length
	};
};
