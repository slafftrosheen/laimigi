import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context, baseURL }) => {
	if (!baseURL) throw new Error('The beacon test requires a configured base URL');
	await context.addCookies([{ name: 'locale', value: 'en', url: baseURL }]);
});

test('the river expedition leads through three stations and lights the beacon', async ({
	page
}) => {
	await page.goto('/atlas?trail=beacon#river-beacon');
	const story = page.getByRole('region', { name: 'Light the river beacon', exact: true });
	const dialog = page.getByRole('dialog');
	await expect(story).toHaveAttribute('data-story-state', 'locked');
	await expect(story.getByRole('button', { name: 'Light the beacon', exact: true })).toHaveCount(0);
	await story.getByRole('button', { name: 'Visit the observatory' }).click();
	for (let star = 1; star <= 5; star++) {
		await dialog.getByRole('button', { name: `Star ${star}`, exact: true }).click();
	}
	await dialog.getByRole('button', { name: 'Go to Creative workshop' }).click();
	for (const pipe of [1, 2, 3, 3, 3]) {
		await dialog.getByRole('button', { name: new RegExp(`^Turn pipe ${pipe}\\.`) }).click();
	}
	await dialog.getByRole('button', { name: 'Go to Meeting tree' }).click();
	await dialog.getByRole('button', { name: /Weight \+2/ }).click();
	await dialog.getByRole('button', { name: /Weight \+3/ }).click();
	await dialog.getByRole('button', { name: 'Test balance' }).click();
	await dialog.getByRole('button', { name: 'Enter the beacon' }).click();
	await expect(dialog.getByRole('button', { name: /^Turn mirror / })).toHaveCount(4);
	await dialog.getByRole('button', { name: 'Show a hint' }).click();
	for (const mirror of [1, 3, 4]) {
		await dialog.getByRole('button', { name: new RegExp(`^Turn mirror ${mirror}\\b`) }).click();
	}
	await expect(dialog.getByText('The river beacon is lit!', { exact: true })).toBeVisible();
	await dialog.getByRole('button', { name: 'See the lit beacon' }).click();
	await expect(dialog).not.toBeVisible();
	await expect(page.locator('[data-beacon]')).toBeFocused();
	await expect(page).toHaveURL(/[?&]place=beacon(?:&|$)/);
	await expect(page.locator('[data-place="beacon"]')).toBeVisible();
	await expect(story).toHaveAttribute('data-story-state', 'lit');
	await page.reload();
	await expect(page.locator('[data-place="beacon"]')).toBeVisible();
	await story.getByRole('button', { name: 'Play the beacon again' }).click();
	await expect(dialog.getByRole('button', { name: /^Turn mirror / })).toHaveCount(4);
	await page.keyboard.press('Escape');
	await expect(story).toHaveAttribute('data-story-state', 'lit');
});

test.describe('returning explorer on a small screen', () => {
	test.use({
		viewport: { width: 360, height: 780 },
		hasTouch: true,
		isMobile: true,
		reducedMotion: 'reduce'
	});

	test('previously earned stamps open the chamber and a second tab sees the beacon light', async ({
		page,
		context
	}) => {
		await page.goto('/atlas');
		// These are the guest stamp keys released before the beacon existed.
		await page.evaluate(() => {
			for (const place of ['tree', 'workshop', 'observatory']) {
				localStorage.setItem('laimigi/field-journal/v1/guest/' + place, '1');
			}
		});
		await page.reload();
		const story = page.getByRole('region', { name: 'Light the river beacon' });
		await expect(story).toHaveAttribute('data-story-state', 'ready');
		const second = await context.newPage();
		await second.goto('/atlas');
		const otherStory = second.getByRole('region', { name: 'Light the river beacon' });
		await expect(otherStory).toHaveAttribute('data-story-state', 'ready');
		await page.getByLabel('Explorer age').selectOption('4-6');
		await story.getByRole('button', { name: 'Light the beacon', exact: true }).tap();
		const dialog = page.getByRole('dialog');
		await expect(dialog.getByRole('button', { name: /^Turn mirror / })).toHaveCount(2);
		await expect
			.poll(() => dialog.evaluate((el) => el.scrollWidth - el.clientWidth))
			.toBeLessThanOrEqual(1);
		await expect
			.poll(() =>
				page.evaluate(
					() => document.documentElement.scrollWidth - document.documentElement.clientWidth
				)
			)
			.toBeLessThanOrEqual(1);
		await dialog.getByRole('button', { name: /^Turn mirror 1\b/ }).tap();
		await dialog.getByRole('button', { name: /^Turn mirror 2\b/ }).tap();
		await expect(otherStory).toHaveAttribute('data-story-state', 'lit');
		await second.close();
	});
});
