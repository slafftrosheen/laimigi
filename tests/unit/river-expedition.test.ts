import { describe, expect, it } from 'vitest';
import { riverExpedition } from '#lib/learning/river-expedition';
import { questRoute } from '#lib/learning/quests';
import type { WorldLocation } from '#lib/types';

const riversideRoutes = (stamps: readonly WorldLocation[]) => ({
	beacon: questRoute('beacon', stamps),
	'moon-garden': questRoute('moon-garden', stamps)
});

const onShore = { sailed: false, signalled: false, archived: false };
const across = { ...onShore, sailed: true };
const delivered = { ...across, signalled: true };

describe('river expedition', () => {
	it('suggests the most advanced unfinished shore and reports supplies without unlocking the boat', () => {
		const states = { beacon: false, 'moon-garden': false };
		expect(riverExpedition(riversideRoutes([]), states, onShore).next).toBe('beacon');
		const partial = riverExpedition(riversideRoutes(['garden', 'school']), states, onShore);
		expect(partial.next).toBe('moon-garden');
		expect(partial.parts['moon-garden']).toBe(2);
		expect(partial.status.ferry).toBe('locked');
	});

	it('suggests crossing, the workshop and archive in order for the active age', () => {
		const restored = { beacon: true, 'moon-garden': true };
		const routes = riversideRoutes([
			'observatory',
			'workshop',
			'tree',
			'garden',
			'library',
			'school'
		]);
		expect(riverExpedition(routes, restored, onShore)).toMatchObject({
			next: 'ferry',
			completed: 2,
			status: { ferry: 'ready', signal: 'locked' }
		});
		expect(riverExpedition(routes, restored, across)).toMatchObject({
			next: 'signal',
			completed: 3,
			status: { ferry: 'complete', signal: 'ready' }
		});
		expect(riverExpedition(routes, restored, delivered)).toMatchObject({
			next: 'archive',
			completed: 4,
			status: { signal: 'complete', archive: 'ready' }
		});
		expect(riverExpedition(routes, restored, { ...delivered, archived: true })).toMatchObject({
			next: null,
			completed: 5,
			status: { archive: 'complete' }
		});
		expect(riverExpedition(routes, restored, { ...across, archived: true }).status.archive).toBe(
			'locked'
		);
	});
});
