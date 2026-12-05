import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 360, height: 780 }, hasTouch: true });

test.beforeEach(async ({ context, baseURL }) => {
	if (!baseURL) throw new Error('The atlas requires a base URL');
	await context.addCookies([{ name: 'locale', value: 'en', url: baseURL }]);
});

async function restoreShores(page: Page, band: string, signalled = false) {
	await page.goto('/atlas');
	await page.evaluate(
		({ band, signalled }) => {
			for (const station of ['observatory', 'workshop', 'tree', 'garden', 'library', 'school']) {
				localStorage.setItem('laimigi/field-journal/v1/guest/' + station, '1');
			}
			localStorage.setItem('laimigi/river-beacon/v1/guest/lit', '1');
			localStorage.setItem('laimigi/moon-garden/v1/guest/bloomed', '1');
			localStorage.setItem('laimigi/night-crossing/v1/guest/' + band, '1');
			if (signalled) localStorage.setItem('laimigi/signal-workshop/v1/guest/' + band, '1');
		},
		{ band, signalled }
	);
}

test('the archive opens after the signal, restores a draft and saves the cartographer mark', async ({
	page
}) => {
	await restoreShores(page, '4-6');
	await page.goto('/atlas?place=archive&age=4-6#river-archive');
	const pin = page.locator('[data-site="archive"]');
	const chapter = page.locator('[data-river-chapter="archive"]');
	const featured = page.locator('[data-place="archive"]');
	const journal = page.getByRole('region', { name: 'River expedition' });
	await expect(chapter).toHaveAttribute('data-status', 'locked');
	await pin.tap();
	await expect(page.getByRole('dialog')).not.toBeVisible();
	await expect(featured.getByRole('button', { name: 'Go to the Signal Workshop' })).toBeFocused();
	await page.evaluate(() => localStorage.setItem('laimigi/signal-workshop/v1/guest/4-6', '1'));
	await page.reload();

	await expect(journal).toContainText('Next stop: River Archive');
	await journal.getByRole('button', { name: 'Continue the river expedition' }).tap();
	const dialog = page.getByRole('dialog', { name: 'River Archive' });
	const file = dialog.getByRole('button', { name: 'File the map' });
	const cell = (index: number) => dialog.locator(`[data-archive-cell="${index}"]`);
	await expect(file).toBeDisabled();
	await cell(1).tap();
	await expect(dialog).toContainText('This piece goes beyond the map outline.');
	await cell(0).tap();
	await expect(cell(0)).toHaveAttribute('data-covered', 'leaf');

	await page.reload();
	await pin.tap();
	await expect(dialog).toContainText('Your unfinished map is back on the sheet.');
	await expect(cell(0)).toHaveAttribute('data-covered', 'leaf');
	await cell(4).tap();
	await cell(6).focus();
	await page.keyboard.press('ArrowRight');
	await expect(cell(7)).toBeFocused();
	await page.keyboard.press('ArrowLeft');
	await page.keyboard.press('Enter');
	await expect(file).toBeEnabled();
	await file.tap();
	await expect(dialog.getByRole('heading', { name: 'Map filed' })).toBeVisible();
	await expect(dialog.getByRole('button', { name: 'Open the River Survey' })).toBeVisible();
	await expect(dialog.getByRole('button', { name: 'Try another map' })).toBeFocused();
	await expect
		.poll(() => dialog.evaluate((el) => el.scrollWidth - el.clientWidth))
		.toBeLessThanOrEqual(1);
	await dialog.getByRole('button', { name: 'River expedition' }).tap();
	await expect(journal).toContainText('5 of 5 chapters complete');
	await expect(pin).toHaveAttribute('data-archive', 'lit');

	await page.reload();
	await expect(chapter).toHaveAttribute('data-status', 'complete');
	await journal.getByRole('button', { name: 'Try another map' }).tap();
	await expect(dialog.locator('[data-archive-game]')).toHaveAttribute('data-round', '1');
	await page.keyboard.press('Escape');
	await page.getByLabel('Explorer age').selectOption('7-9');
	await expect(chapter).toHaveAttribute('data-status', 'locked');
});

test('older explorers can turn a piece to fit and lift it to try another position', async ({
	page
}) => {
	await restoreShores(page, '10-12', true);
	await page.goto('/atlas?place=archive&age=10-12#river-archive');
	await page.locator('[data-site="archive"]').tap();
	const dialog = page.getByRole('dialog', { name: 'River Archive' });
	const first = dialog.locator('[data-archive-cell="0"]');
	await expect(dialog).toContainText('cover each symbol with its matching piece.');
	await first.tap();
	await expect(dialog).toContainText('This piece goes beyond the map outline.');
	const turn = dialog.getByRole('button', { name: 'Turn piece right' });
	for (let i = 0; i < 3; i += 1) await turn.tap();
	await first.tap();
	await expect(first).toHaveAttribute('data-covered', 'leaf');
	await dialog.getByRole('button', { name: 'Leaf', exact: true }).tap();
	await dialog.getByRole('button', { name: 'Lift selected piece' }).tap();
	await expect(first).not.toHaveAttribute('data-covered');
	await expect(dialog.getByRole('button', { name: 'File the map' })).toBeDisabled();
});
