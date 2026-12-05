import { crossingOpen, type CrossingShores } from './night-crossing';
import { questIds, type QuestId } from './quests';

export const riverChapters = [...questIds, 'ferry', 'signal', 'archive'] as const;
export type RiverChapter = (typeof riverChapters)[number];
export type ChapterStatus = 'gathering' | 'locked' | 'ready' | 'complete';

type ShoreRoutes = Record<QuestId, { collected: readonly string[]; ready: boolean }>;
type RiverMarks = { sailed: boolean; signalled: boolean; archived: boolean };

export function riverExpedition(
	routes: ShoreRoutes,
	cleared: CrossingShores,
	{ sailed, signalled, archived }: RiverMarks
) {
	const canSail = crossingOpen(cleared);
	const crossed = canSail && sailed;
	const delivered = crossed && signalled;

	function shoreStatus(id: QuestId): ChapterStatus {
		if (!routes[id].ready) return 'gathering';
		return cleared[id] ? 'complete' : 'ready';
	}

	const status: Record<RiverChapter, ChapterStatus> = {
		beacon: shoreStatus('beacon'),
		'moon-garden': shoreStatus('moon-garden'),
		ferry: !canSail ? 'locked' : crossed ? 'complete' : 'ready',
		signal: !crossed ? 'locked' : delivered ? 'complete' : 'ready',
		archive: !delivered ? 'locked' : archived ? 'complete' : 'ready'
	};
	const unfinishedShores = questIds.filter((id) => status[id] !== 'complete');
	const nextShore = unfinishedShores.sort(
		(a, b) => routes[b].collected.length - routes[a].collected.length
	)[0];
	const next: RiverChapter | null =
		nextShore ?? (!crossed ? 'ferry' : !delivered ? 'signal' : !archived ? 'archive' : null);

	return {
		status,
		next,
		completed: riverChapters.filter((id) => status[id] === 'complete').length,
		parts: {
			beacon: routes.beacon.collected.length,
			'moon-garden': routes['moon-garden'].collected.length
		}
	};
}

export type RiverProgress = ReturnType<typeof riverExpedition>;
