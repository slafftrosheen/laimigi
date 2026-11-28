import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ context, baseURL }) => {
	if (!baseURL) throw new Error('The atlas test requires a configured base URL');
	await context.addCookies([{ name: 'locale', value: 'en', url: baseURL }]);
});

async function expectPageToFit(page: Page) {
	await expect
		.poll(() =>
			page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth
			)
		)
		.toBeLessThanOrEqual(1);
}

test('a visitor can enter the atlas or follow a field guide entry straight to its expedition', async ({
	page
}) => {
	await page.goto('/');
	const suggestion = page.getByRole('complementary', { name: 'Your next stop' }).getByRole('link');
	const firstStop = (await suggestion.getAttribute('href')) ?? '';
	expect(firstStop).toMatch(/\/atlas\?place=/);
	await page.getByRole('button', { name: 'Spin the compass' }).click();
	await expect(suggestion).not.toHaveAttribute('href', firstStop);

	await page.getByRole('link', { name: 'Open the atlas', exact: true }).click();
	await expect(page).toHaveURL(/\/atlas$/);
	await expect(page.locator('#field-journal')).toBeVisible();
	const map = page
		.getByRole('figure')
		.filter({ has: page.getByRole('button', { name: 'Zoom in' }) });
	const garden = map.getByRole('button', { name: 'Botanical garden', exact: true });
	await garden.click();
	await expect(garden).toHaveAttribute('aria-pressed', 'true');
	await expect(page.locator('[data-place="garden"]')).toBeVisible();
	const overview = map.getByRole('button', { name: 'Show the whole map' });
	await map.getByRole('button', { name: 'Zoom in' }).click();
	await expect(overview).toHaveText('150%');
	await overview.click();
	await expect(overview).toHaveText('100%');
	await expectPageToFit(page);

	await page.goto('/');
	await page
		.locator('#world')
		.getByRole('link', { name: /Observatory/ })
		.click();
	await expect(page).toHaveURL(/\/atlas\?place=observatory$/);
	const station = page.locator('[data-place="observatory"]').filter({
		has: page.getByRole('button', { name: 'Start expedition', exact: true })
	});
	const open = station.getByRole('button', { name: 'Start expedition', exact: true });
	await expect(open).toBeEnabled();
	await open.focus();
	await open.press('Enter');
	const expedition = page.getByRole('dialog');
	await expect(expedition.getByRole('button', { name: 'Star 1', exact: true })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(expedition).not.toBeVisible();
	await expect(open).toBeFocused();
});

test.describe('touch atlas', () => {
	test.use({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });

	test('age changes adjust the constellation and a solved expedition earns a persistent stamp', async ({
		page
	}) => {
		await page.goto('/atlas?place=observatory');
		const age = page.getByLabel('Explorer age');
		const start = page.getByRole('button', { name: 'Start expedition', exact: true });
		const journal = page.locator('#field-journal');
		const stamp = journal.getByRole('listitem').filter({ hasText: 'Observatory' });
		await expect(stamp).toContainText('Stamp to discover');
		await expectPageToFit(page);

		await age.selectOption('4-6');
		await start.tap();
		const dialog = page.getByRole('dialog');
		const stars = dialog.getByRole('button', { name: /^Star \d+$/ });
		await expect(stars).toHaveCount(4);
		await dialog.getByRole('button', { name: 'Star 2', exact: true }).tap();
		await expect(dialog.getByText(/Look again and try another one/)).toBeVisible();
		await expect(dialog.getByRole('button', { name: 'Star 2', exact: true })).toHaveAttribute(
			'aria-pressed',
			'false'
		);
		await dialog.getByRole('button', { name: 'Close expedition', exact: true }).tap();
		await expect(dialog).not.toBeVisible();
		await expect(stamp).toContainText('Stamp to discover');

		await age.selectOption('10-12');
		await start.tap();
		await expect(stars).toHaveCount(6);
		await expectPageToFit(page);
		// A correctly sized dialog can still conceal its own overflowing scroll content.
		expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
		for (let index = 1; index <= 6; index++) {
			await dialog.getByRole('button', { name: `Star ${index}`, exact: true }).tap();
		}
		await expect(dialog.getByText('Discovery made!', { exact: true })).toBeVisible();
		await dialog.getByRole('button', { name: 'Close expedition', exact: true }).tap();
		await expect(stamp).toContainText('Stamp collected');
		await page.reload();
		await expect(stamp).toContainText('Stamp collected');
		await expect(journal.getByRole('status')).toHaveText(/1\s*\/\s*6/);
		await expectPageToFit(page);
	});
});
