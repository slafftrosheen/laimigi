import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context, baseURL }) => {
	if (!baseURL) throw new Error('The moon garden test requires a configured base URL');
	await context.addCookies([{ name: 'locale', value: 'en', url: baseURL }]);
});

test('the moon garden story opens from the platform and blooms separately from the beacon', async ({
	page
}) => {
	await page.goto('/platform');
	await page.locator('a[href$="trail=moon-garden#moon-garden"]').first().click();
	const story = page.getByRole('region', { name: 'Wake the moon garden' });
	const dialog = page.getByRole('dialog');
	await expect(story).toHaveAttribute('data-story-state', 'locked');
	await story.getByRole('button', { name: 'Visit the botanical garden', exact: true }).click();
	await dialog.locator('[data-tray="B"]').click();
	await dialog.locator('[data-check-trays]').click();
	await dialog.locator('[data-gain="7"]').click();
	await page.keyboard.press('Escape');
	const journal = page.getByRole('region', { name: 'River expedition' });
	await expect(journal).toContainText('Next stop: Library');
	await expect(journal.locator('[data-river-chapter="moon-garden"]')).toContainText(
		'1 of 3 supplies'
	);
	await journal.getByRole('button', { name: 'Continue the river expedition' }).click();
	await expect(page).toHaveURL(/[?&]trail=moon-garden(?:&|$)/);
	for (const direction of [2, 2, 1, 1, 1, 1, 0, 0, 2, 2]) {
		await dialog.locator(`[data-code-dir="${direction}"]`).click();
	}
	await dialog.locator('[data-code-run]').click();
	await dialog.getByRole('button', { name: /Go to House of knowledge/i }).click();
	for (const answer of ['15', '6', '18']) {
		const input = dialog.locator('[data-machine-answer]');
		await input.fill(answer);
		await input.press('Enter');
	}
	await dialog.getByRole('button', { name: 'Enter the greenhouse', exact: true }).click();

	const board = dialog.locator('[data-moon-garden]');
	const send = board.getByRole('button', { name: 'Send the seed cart', exact: true });
	await expect(send).toBeDisabled();
	for (const cell of [1, 2, 7, 12, 13, 18, 19, 14, 9]) {
		await board.locator(`[data-cell="${cell}"]`).click();
	}
	await send.click();
	await expect(board).toHaveAttribute('data-phase', 'bloomed');
	await dialog.getByRole('button', { name: 'See the moonflowers', exact: true }).click();
	await expect(dialog).not.toBeVisible();
	await expect(page.locator('[data-greenhouse]')).toBeFocused();
	await expect(page.locator('[data-place="greenhouse"]')).toBeVisible();
	await expect(story).toHaveAttribute('data-story-state', 'blooming');

	await page.reload();
	await expect(story).toHaveAttribute('data-story-state', 'blooming');
	await page.getByRole('tab', { name: 'River beacon', exact: true }).click();
	const beacon = page.getByRole('region', { name: 'Light the river beacon' });
	await expect(beacon).toHaveAttribute('data-story-state', 'locked');
	await expect(page).not.toHaveURL(/[?&]place=/);
	await page.getByRole('tab', { name: 'River beacon', exact: true }).press('ArrowRight');
	await expect(page.getByRole('tab', { name: 'Moon garden', exact: true })).toBeFocused();
	await story.getByRole('button', { name: 'Plant the moon garden again' }).click();
	await expect(board).toHaveAttribute('data-phase', 'planning');
	await page.keyboard.press('Escape');
	await expect(story).toHaveAttribute('data-story-state', 'blooming');
});

test.describe('a returning explorer on a phone', () => {
	test.use({
		viewport: { width: 360, height: 780 },
		isMobile: true,
		hasTouch: true,
		contextOptions: { reducedMotion: 'reduce' }
	});

	test('legacy guest stamps open a shared greenhouse link and a second tab sees it bloom', async ({
		page,
		context
	}) => {
		await page.goto('/atlas');
		// A returning guest already lit the beacon and earned all six field journal stamps.
		await page.evaluate(() => {
			for (const place of ['observatory', 'workshop', 'tree', 'library', 'school', 'garden']) {
				localStorage.setItem('laimigi/field-journal/v1/guest/' + place, '1');
			}
			localStorage.setItem('laimigi/river-beacon/v1/guest/lit', '1');
		});
		await page.goto('/atlas?place=greenhouse');
		const story = page.getByRole('region', { name: 'Wake the moon garden' });
		await expect(story).toHaveAttribute('data-story-state', 'ready');
		await expect(page.locator('[data-place="greenhouse"]')).toBeVisible();
		const second = await context.newPage();
		await second.goto('/atlas?trail=moon-garden#moon-garden');
		const otherStory = second.getByRole('region', { name: 'Wake the moon garden' });
		await expect(otherStory).toHaveAttribute('data-story-state', 'ready');

		await page.getByLabel('Explorer age').selectOption('4-6');
		await page.locator('[data-greenhouse]').tap();
		const dialog = page.getByRole('dialog');
		const board = dialog.locator('[data-moon-garden]');
		await expect(board).toHaveAttribute('data-phase', 'planning');
		await expect
			.poll(() => dialog.evaluate((el) => el.scrollWidth - el.clientWidth))
			.toBeLessThanOrEqual(1);
		await board.getByRole('button', { name: 'Show a hint' }).tap();
		await board.locator('[data-hinted="true"]').tap();
		for (const cell of [2, 6, 10, 11]) {
			await board.locator(`[data-cell="${cell}"]`).tap();
		}
		await board.getByRole('button', { name: 'Send the seed cart' }).tap();
		await expect(otherStory).toHaveAttribute('data-story-state', 'blooming');
		await second.getByRole('tab', { name: 'River beacon', exact: true }).tap();
		await expect(second.getByRole('region', { name: 'Light the river beacon' })).toHaveAttribute(
			'data-story-state',
			'lit'
		);
		await board.getByRole('button', { name: 'Plant another garden' }).tap();
		await expect(board).toHaveAttribute('data-phase', 'planning');
		await expect(dialog.getByRole('button', { name: 'See the moonflowers' })).toHaveCount(0);
		await expect
			.poll(() =>
				page.evaluate(
					() => document.documentElement.scrollWidth - document.documentElement.clientWidth
				)
			)
			.toBeLessThanOrEqual(1);
		await second.close();
	});
});
