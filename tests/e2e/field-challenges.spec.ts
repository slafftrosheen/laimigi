import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, contextOptions: { reducedMotion: 'reduce' } });

test.beforeEach(async ({ context, baseURL }) => {
	if (!baseURL) throw new Error('The station tests require a configured base URL');
	await context.addCookies([{ name: 'locale', value: 'en', url: baseURL }]);
});

async function openChallenge(page: Page, place: string) {
	await page.goto('/atlas?place=' + place);
	await page.getByLabel('Explorer age').selectOption('10-12');
	await page.locator(`[data-place="${place}"]`).getByRole('button').click();
	const dialog = page.getByRole('dialog');
	await expect(dialog).toBeVisible();
	expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
	return dialog;
}

async function expectMastery(page: Page, place: string) {
	const dialog = page.getByRole('dialog');
	await expect(dialog.getByText('Discovery made!', { exact: true })).toBeVisible();
	await dialog.getByRole('button', { name: 'Close expedition', exact: true }).click();
	const entry = page.locator('#field-journal').getByRole('listitem').filter({ hasText: place });
	await expect(entry.locator('[data-band="10-12"]')).toHaveAttribute('data-earned', 'true');
	await expect(entry.locator('[data-band="7-9"]')).toHaveAttribute('data-earned', 'false');
}

test('the oldest garden challenge requires a fair trial and evidence from both trays', async ({
	page
}) => {
	const dialog = await openChallenge(page, 'garden');
	await dialog.locator('[data-tray="A"]').click();
	await dialog.locator('[data-tray="B"]').click();
	await dialog.locator('[data-check-trays]').click();
	await expect(dialog.locator('[data-growth-feedback]')).toContainText(/water/i);
	await expect(dialog.locator('[data-gain]')).toHaveCount(0);
	await dialog.locator('[data-tray="B"]').click();
	await dialog.locator('[data-tray="C"]').click();
	await dialog.locator('[data-check-trays]').click();
	await expect(dialog.getByText('Discovery made!', { exact: true })).toHaveCount(0);
	await dialog.locator('[data-gain="4"]').click();
	await expectMastery(page, 'Botanical garden');
});

test('older explorers balance the branch by adjusting each load’s distance', async ({ page }) => {
	const dialog = await openChallenge(page, 'tree');
	await dialog.locator('[data-load="0"][data-notch="3"]').click();
	await dialog.locator('[data-load="1"][data-notch="3"]').click();
	await dialog.locator('[data-check-balance]').click();
	await expect(dialog.locator('[data-balance-feedback]')).toContainText(/empty notch/i);
	await dialog.locator('[data-load="1"][data-notch="2"]').click();
	await dialog.locator('[data-check-balance]').click();
	await expectMastery(page, 'Meeting tree');
});

test('the number machine checks forward and inverse reasoning before awarding mastery', async ({
	page
}) => {
	const dialog = await openChallenge(page, 'school');
	const answer = dialog.locator('[data-machine-answer]');
	await answer.fill('1');
	await answer.press('Enter');
	await expect(dialog.getByText('Discovery made!', { exact: true })).toHaveCount(0);
	for (const value of ['19', '10', '27']) {
		await answer.fill(value);
		await answer.press('Enter');
	}
	await expectMastery(page, 'House of knowledge');
});

test('the library robot can complete the route within its program budget using repeats', async ({
	page
}) => {
	const dialog = await openChallenge(page, 'library');
	for (const [direction, distance] of [
		[1, 2],
		[2, 2],
		[3, 2],
		[2, 2],
		[1, 3],
		[1, 1]
	]) {
		await dialog.locator(`[data-code-dir="${direction}"]`).click();
		for (let i = 1; i < distance; i++) await dialog.locator('[data-code-repeat]').click();
	}
	await dialog.locator('[data-code-run]').click();
	await expectMastery(page, 'Library');
});

test('the workshop requires connected pipes and the specified water allocation', async ({
	page
}) => {
	const dialog = await openChallenge(page, 'workshop');
	for (const [cell, turns] of [
		[3, 2],
		[6, 1],
		[7, 2],
		[8, 3],
		[9, 3],
		[11, 2],
		[12, 2],
		[17, 3],
		[18, 3]
	]) {
		const pipe = dialog.locator(`[data-network-cell="${cell}"]`);
		for (let i = 0; i < turns; i++) await pipe.click();
	}
	await dialog.locator('[data-test-water]').click();
	await expect(dialog.getByText('Discovery made!', { exact: true })).toHaveCount(0);
	for (const [valve, target] of [
		['2', '6'],
		['3', '3']
	]) {
		const slider = dialog.locator(`[data-valve="${valve}"]`);
		await slider.press('Home');
		const initial = Number(await slider.inputValue());
		for (let amount = initial; amount < Number(target); amount++) await slider.press('ArrowRight');
		await expect(slider).toHaveValue(target);
	}
	await dialog.locator('[data-test-water]').click();
	await expectMastery(page, 'Creative workshop');
});
