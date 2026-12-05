import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 320, height: 720 }, hasTouch: true });

test.beforeEach(async ({ context, baseURL }) => {
	if (!baseURL) throw new Error('The atlas requires a base URL');
	await context.addCookies([{ name: 'locale', value: 'en', url: baseURL }]);
});

async function restoreExpedition(page: Page, band: string, archived: boolean) {
	await page.goto('/atlas?age=' + band + '#river-survey');
	await page.evaluate(
		({ band, archived }) => {
			for (const station of ['observatory', 'workshop', 'tree', 'garden', 'library', 'school']) {
				localStorage.setItem('laimigi/field-journal/v1/guest/' + station, '1');
			}
			localStorage.setItem('laimigi/river-beacon/v1/guest/lit', '1');
			localStorage.setItem('laimigi/moon-garden/v1/guest/bloomed', '1');
			localStorage.setItem('laimigi/night-crossing/v1/guest/' + band, '1');
			localStorage.setItem('laimigi/signal-workshop/v1/guest/' + band, '1');
			if (archived) localStorage.setItem('laimigi/river-archive/v1/guest/' + band, '1');
		},
		{ band, archived }
	);
	await page.reload();
}

test('surveys open after filing an archive map and resume at the next case on the same device', async ({
	page
}) => {
	await restoreExpedition(page, '4-6', false);
	const card = page.getByRole('region', { name: 'River Survey', exact: true });
	const open = card.getByRole('button', { name: 'Open the River Survey' });
	await expect(card).toContainText('File a map in the River Archive for this age group');
	await expect(open).toHaveCount(0);
	await page.evaluate(() => localStorage.setItem('laimigi/river-archive/v1/guest/4-6', '1'));
	await page.reload();
	await open.tap();
	const dialog = page.getByRole('dialog', { name: 'River Survey' });
	const check = dialog.getByRole('button', { name: 'Check the survey' });
	await dialog.getByRole('radio', { name: 'Reed bank' }).check();
	await check.tap();
	await expect(dialog.getByRole('status')).toContainText('Count the animals');
	await dialog.getByRole('radio', { name: 'Reed bank' }).focus();
	await page.keyboard.press('ArrowDown');
	await expect(dialog.getByRole('radio', { name: 'Willow bend' })).toBeChecked();
	await check.tap();
	await expect(dialog.getByRole('heading', { name: 'Survey filed' })).toBeFocused();
	await expect(dialog).toContainText('Willow bend recorded 3.');
	await expect
		.poll(() => dialog.evaluate((el) => el.scrollWidth - el.clientWidth))
		.toBeLessThanOrEqual(1);
	await page.keyboard.press('Escape');
	await expect(open).toBeFocused();
	await expect(card).toContainText('1 of 3 surveys filed on this device');
	await page.reload();
	await open.tap();
	await expect(dialog.getByRole('heading', { name: 'Ducks' })).toBeVisible();
	await expect(dialog.getByRole('button', { name: 'Survey 1 Filed' })).toBeVisible();
	await page.keyboard.press('Escape');
	await page.getByLabel('Explorer age').selectOption('7-9');
	await expect(open).toHaveCount(0);
});

test('older explorers justify a conclusion with two comparable observation records', async ({
	page
}) => {
	await restoreExpedition(page, '10-12', true);
	await page.getByRole('button', { name: 'Open the River Survey' }).tap();
	const dialog = page.getByRole('dialog', { name: 'River Survey' });
	const check = dialog.getByRole('button', { name: 'Check the survey' });
	await dialog.getByRole('radio', { name: 'Reed bank' }).check();
	await dialog.getByRole('checkbox', { name: /^Visit 1/ }).check();
	await check.tap();
	await expect(dialog.getByRole('status')).toContainText('Select two visits');
	await dialog.getByRole('checkbox', { name: /^Visit 2/ }).check();
	await check.tap();
	await expect(dialog.getByRole('status')).toContainText('Both visits need to last 10 minutes');
	await dialog.getByRole('radio', { name: 'Pebble island' }).check();
	await expect(dialog.getByRole('checkbox', { name: /^Visit 1/ })).not.toBeChecked();
	await dialog.getByRole('checkbox', { name: /^Visit 2/ }).check();
	await dialog.getByRole('checkbox', { name: /^Visit 1/ }).check();
	await check.tap();
	await expect(dialog).toContainText(
		'Visit 1 and visit 2 at Pebble island both lasted 10 minutes.'
	);
	await dialog.getByRole('button', { name: 'Next survey' }).tap();
	await expect(dialog.getByRole('heading', { name: 'Ducks' })).toBeFocused();
});

test('the middle band compares change between visits instead of the biggest latest count', async ({
	page
}) => {
	await restoreExpedition(page, '7-9', true);
	await page.getByRole('button', { name: 'Open the River Survey' }).tap();
	const dialog = page.getByRole('dialog', { name: 'River Survey' });
	const check = dialog.getByRole('button', { name: 'Check the survey' });
	await expect(dialog).toContainText('Both visits lasted 10 minutes at every site.');
	await dialog.getByRole('radio', { name: 'Pebble island' }).check();
	await check.tap();
	await expect(dialog.getByRole('status')).toContainText('Compare the first and later count');
	await dialog.getByRole('radio', { name: 'Willow bend' }).check();
	await check.tap();
	await expect(dialog).toContainText(
		'Willow bend recorded 1 on the earlier visit and 6 on the later visit.'
	);
});
