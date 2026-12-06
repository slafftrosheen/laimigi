import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ context, baseURL }) => {
	if (!baseURL) throw new Error('The ferry tests require a configured base URL');
	await context.addCookies([{ name: 'locale', value: 'en', url: baseURL }]);
});

async function restoreShores(page: Page, both = true) {
	await page.goto('/atlas');
	await page.evaluate((restoreGarden) => {
		for (const station of ['observatory', 'workshop', 'tree', 'garden', 'library', 'school']) {
			localStorage.setItem('laimigi/field-journal/v1/guest/' + station, '1');
		}
		localStorage.setItem('laimigi/river-beacon/v1/guest/lit', '1');
		if (restoreGarden) localStorage.setItem('laimigi/moon-garden/v1/guest/bloomed', '1');
	}, both);
}

const panel = (page: Page) => page.locator('[data-night-crossing]');
const ferry = (page: Page) => page.getByRole('dialog').locator('[data-ferry-game]');
const pin = (page: Page) => page.locator('[data-site="ferry"]');

async function plan(page: Page, moves: string[]) {
	for (const move of moves) {
		const selector = move === 'wait' ? '[data-ferry-wait]' : `[data-ferry-dock="${move}"]`;
		await ferry(page).locator(selector).click();
	}
}

test('a shared ferry link takes a returning explorer to the unfinished shore', async ({ page }) => {
	await restoreShores(page, false);
	await page.goto('/atlas?place=ferry&trail=beacon#night-crossing');
	await expect(page.locator('[data-place="ferry"]')).toBeVisible();
	await expect(pin(page)).toHaveAttribute('data-ferry', 'locked');
	await expect(panel(page)).toHaveAttribute('data-night-crossing', 'locked');
	await pin(page).click();
	await expect(page.getByRole('dialog')).not.toBeVisible();
	await panel(page).locator('[data-shore="moon-garden"]').click();
	await expect(page).toHaveURL(/[?&]trail=moon-garden(?:&|#|$)/);
	await expect(page).not.toHaveURL(/[?&]place=/);
	await expect(page.getByRole('region', { name: 'Wake the moon garden' })).toHaveAttribute(
		'data-story-state',
		'ready'
	);
	await page.goBack();
	await expect(page.locator('[data-place="ferry"]')).toBeVisible();
	await expect(panel(page)).toHaveAttribute('data-night-crossing', 'locked');
});

test('interrupting a crossing leaves the reward unearned; a completed crossing lights the ferry', async ({
	page,
	context
}) => {
	await restoreShores(page);
	await page.goto('/platform?age=4-6');
	const invitation = page.locator('[data-crossing-link]');
	await invitation.click();
	await expect(page).toHaveURL(/[?&]place=ferry(?:&|#|$)/);
	await expect(page).toHaveURL(/[?&]age=4-6(?:&|#|$)/);
	await expect(panel(page)).toHaveAttribute('data-night-crossing', 'ready');
	const watch = await context.newPage();
	await watch.goto('/atlas?place=ferry&age=4-6');
	await expect(pin(watch)).toHaveAttribute('data-ferry', 'ready');

	await panel(page).locator('[data-board-ferry]').click();
	const game = ferry(page);
	const route = ['reed', 'heron', 'lighthouse'];
	await plan(page, route);
	await game.locator('[data-ferry-sail]').click();
	await expect(game).toHaveAttribute('data-phase', 'sailing');
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).not.toBeVisible();
	await expect(panel(page)).toHaveAttribute('data-night-crossing', 'ready');
	await expect(pin(watch)).toHaveAttribute('data-ferry', 'ready');

	await pin(page).click();
	await expect(game).toHaveAttribute('data-ferry-planned', '0');
	await plan(page, route);
	await game.locator('[data-ferry-sail]').click();
	await game.locator('[data-ferry-skip]').click();
	await expect(game).toHaveAttribute('data-phase', 'arrived');
	await expect(
		page.getByRole('dialog').getByRole('button', { name: 'Open the workshop' })
	).toBeVisible();
	await expect(panel(watch)).toHaveAttribute('data-night-crossing', 'sailed');
	await game.locator('[data-ferry-replay]').click();
	await expect(game).toHaveAttribute('data-phase', 'planning');
	await expect(game).toHaveAttribute('data-round', '1');
	await page.keyboard.press('Escape');
	await page.getByLabel('Explorer age').selectOption('7-9');
	await expect(panel(page)).toHaveAttribute('data-night-crossing', 'ready');
	await expect(pin(page)).toHaveAttribute('data-ferry', 'lit');
	await expect(panel(page).locator('[data-sailed-band="4-6"]')).toBeVisible();
	await expect(panel(page).locator('[data-sailed-band="7-9"]')).toHaveCount(0);
	await watch.reload();
	await expect(panel(watch)).toHaveAttribute('data-night-crossing', 'sailed');
	await watch.close();
});

test.describe('planning on a small chart', () => {
	test.use({
		viewport: { width: 360, height: 780 },
		hasTouch: true,
		contextOptions: { reducedMotion: 'reduce' }
	});

	test('a navigator can undo a costly detour and deliver both parcels on six oil', async ({
		page
	}) => {
		await restoreShores(page);
		await page.goto('/atlas?place=ferry');
		await pin(page).tap();
		const game = ferry(page);
		await plan(page, ['bell', 'willow', 'reed']);
		await expect(game.locator('[data-ferry-feedback]')).toHaveAttribute('data-error', 'fuel');
		await expect(game).toHaveAttribute('data-ferry-planned', '2');
		await game.locator('[data-ferry-undo]').tap();
		await game.locator('[data-ferry-undo]').tap();
		await plan(page, ['reed', 'willow', 'lighthouse']);
		await game.locator('[data-ferry-sail]').tap();
		await expect(game).toHaveAttribute('data-phase', 'arrived');
		await page.getByRole('button', { name: 'See the ferry on the river' }).tap();
		await expect(pin(page)).toBeFocused();
		await expect(panel(page)).toHaveAttribute('data-night-crossing', 'sailed');
		await expect
			.poll(() => page.locator('html').evaluate((el) => el.scrollWidth - el.clientWidth))
			.toBeLessThanOrEqual(1);
	});

	test('a night pilot reads the harbour signal and delivers the ordered manifest', async ({
		page
	}) => {
		await restoreShores(page);
		await page.goto('/atlas?place=ferry&age=10-12');
		await panel(page).locator('[data-board-ferry]').tap();
		const game = ferry(page);
		await plan(page, ['reed']);
		await expect(game.locator('[data-ferry-feedback]')).toHaveAttribute('data-error', 'tide');
		await expect(game).toHaveAttribute('data-ferry-planned', '0');
		await plan(page, ['wait', 'bell']);
		await game.locator('[data-ferry-hint]').tap();
		await expect(game.locator('[data-ferry-feedback]')).toContainText(/undo/i);
		await game.locator('[data-ferry-undo]').tap();
		await plan(page, ['reed', 'heron']);
		await expect(game.locator('[data-ferry-feedback]')).toHaveAttribute('data-error', 'order');
		await plan(page, ['willow', 'heron', 'lighthouse']);
		await game.locator('[data-ferry-sail]').tap();
		await expect(game).toHaveAttribute('data-phase', 'arrived');
		await expect
			.poll(() => game.evaluate((el) => el.scrollWidth - el.clientWidth))
			.toBeLessThanOrEqual(1);
		await page.keyboard.press('Escape');
		await expect(panel(page)).toHaveAttribute('data-night-crossing', 'sailed');
	});
});
