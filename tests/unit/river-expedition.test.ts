import { describe, expect, it } from 'vitest';
import { riverExpedition } from '#lib/learning/river-expedition';
import { questRoute } from '#lib/learning/quests';
import type { WorldLocation } from '#lib/types';

const riversideRoutes = (stamps: readonly WorldLocation[]) => ({
	beacon: questRoute('beacon', stamps),
	'moon-garden': questRoute('moon-garden', stamps)
});

describe('river expedition', () => {
	it('suggests the most advanced unfinished shore and reports supplies without unlocking the boat', () => {
		const states = { beacon: false, 'moon-garden': false };
		expect(riverExpedition(riversideRoutes([]), states, false, false).next).toBe('beacon');
		const partial = riverExpedition(riversideRoutes(['garden', 'school']), states, false, false);
		expect(partial.next).toBe('moon-garden');
		expect(partial.parts['moon-garden']).toBe(2);
		expect(partial.status.ferry).toBe('locked');
	});

	it('suggests the ferry then the workshop for the active age', () => {
		const restored = { beacon: true, 'moon-garden': true };
		const routes = riversideRoutes([
			'observatory',
			'workshop',
			'tree',
			'garden',
			'library',
			'school'
		]);
		expect(riverExpedition(routes, restored, false, false)).toMatchObject({
			next: 'ferry',
			completed: 2,
			status: { ferry: 'ready', signal: 'locked' }
		});
		expect(riverExpedition(routes, restored, true, false)).toMatchObject({
			next: 'signal',
			completed: 3,
			status: { ferry: 'complete', signal: 'ready' }
		});
		expect(riverExpedition(routes, restored, true, true)).toMatchObject({
			next: null,
			completed: 4
		});
	});
});
