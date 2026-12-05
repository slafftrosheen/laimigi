import { crossingOpen, type CrossingShores } from './night-crossing';
import { questIds, type QuestId } from './quests';

export const riverChapters = [...questIds, 'ferry', 'signal'] as const;
export type RiverChapter = (typeof riverChapters)[number];
export type ChapterStatus = 'gathering' | 'locked' | 'ready' | 'complete';

type ShoreRoutes = Record<QuestId, { collected: readonly string[]; ready: boolean }>;

export function riverExpedition(
	routes: ShoreRoutes,
	cleared: CrossingShores,
	sailed: boolean,
	signalled: boolean
) {
	const canSail = crossingOpen(cleared);
	const crossed = canSail && sailed;

	function shoreStatus(id: QuestId): ChapterStatus {
		if (!routes[id].ready) return 'gathering';
		return cleared[id] ? 'complete' : 'ready';
	}

	const status: Record<RiverChapter, ChapterStatus> = {
		beacon: shoreStatus('beacon'),
		'moon-garden': shoreStatus('moon-garden'),
		ferry: !canSail ? 'locked' : crossed ? 'complete' : 'ready',
		signal: !crossed ? 'locked' : signalled ? 'complete' : 'ready'
	};
	const unfinishedShores = questIds.filter((id) => status[id] !== 'complete');
	const nextShore = unfinishedShores.sort(
		(a, b) => routes[b].collected.length - routes[a].collected.length
	)[0];
	const next: RiverChapter | null =
		nextShore ?? (!crossed ? 'ferry' : !signalled ? 'signal' : null);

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
