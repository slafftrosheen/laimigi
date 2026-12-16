import type { SupabaseClient } from '@supabase/supabase-js';
import { atlasMarks, isAtlasMark, type SavedAtlasMark } from '#lib/learning/atlas-progress';

export async function getAtlasMarks(
	supabase: SupabaseClient,
	heroIds: readonly string[]
): Promise<SavedAtlasMark[] | null> {
	const saved: SavedAtlasMark[] = [];
	// Each hero has a bounded mark catalog. Chunk the IDs below the Data API's
	// row cap and keep query strings bounded for larger family accounts.
	const batch = Math.max(1, Math.floor(1000 / atlasMarks.length));
	for (let start = 0; start < heroIds.length; start += batch) {
		const { data, error } = await supabase
			.from('atlas_marks')
			.select('child_profile_id,mark')
			.in('child_profile_id', heroIds.slice(start, start + batch));
		if (error || !data) return null;
		for (const row of data) {
			if (isAtlasMark(row.mark))
				saved.push({ child_profile_id: row.child_profile_id, mark: row.mark });
		}
	}
	return saved;
}
