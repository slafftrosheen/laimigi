import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 360, height: 780 }, hasTouch: true });

test('an age-specific ferry crossing opens the workshop and a solved board survives a reload', async ({
	page,
	context,
	baseURL
}) => {
	if (!baseURL) throw new Error('The atlas requires a base URL');
	await context.addCookies([{ name: 'locale', value: 'en', url: baseURL }]);
	await page.goto('/atlas');
	await page.evaluate(() => {
		for (const station of ['observatory', 'workshop', 'tree', 'garden', 'library', 'school']) {
			localStorage.setItem('laimigi/field-journal/v1/guest/' + station, '1');
		}
		localStorage.setItem('laimigi/river-beacon/v1/guest/lit', '1');
		localStorage.setItem('laimigi/moon-garden/v1/guest/bloomed', '1');
		localStorage.setItem('laimigi/night-crossing/v1/guest/10-12', '1');
	});
	await page.goto('/atlas?place=signal&age=4-6#signal-workshop');

	const pin = page.locator('[data-site="signal"]');
	const landing = page.locator('[data-signal-landing]');
	const journal = page.getByRole('region', { name: 'River expedition' });
	await expect(journal).toContainText('Next stop: Night ferry');
	await expect(journal.locator('[data-river-chapter="signal"]')).toHaveAttribute(
		'data-status',
		'locked'
	);
	await expect(pin).toHaveAttribute('data-signal', 'locked');
	await pin.tap();
	await expect(page.getByRole('dialog')).not.toBeVisible();
	await expect(landing.getByRole('button', { name: 'Go to the ferry' })).toBeVisible();

	await page.getByLabel('Explorer age').selectOption('10-12');
	await expect(pin).toHaveAttribute('data-signal', 'ready');
	await expect(journal).toContainText('Ages 10–12');
	await expect(journal).toContainText('3 of 5 chapters complete');
	await expect(journal).toContainText('Next stop: Signal Workshop');
	await journal.getByRole('button', { name: 'Continue the river expedition' }).tap();

	const dialog = page.getByRole('dialog', { name: 'Signal Workshop' });
	const game = dialog.locator('[data-signal-game]');
	const check = game.getByRole('button', { name: 'Test the signal' });
	const feedback = game.locator('[data-signal-feedback]');
	await check.tap();
	await expect(feedback).toHaveText('Fill every slot before testing.');
	for (const name of ['Leaf', 'Wave']) {
		await game.getByRole('button', { name, exact: true }).tap();
	}
	await page.reload();
	await journal.getByRole('button', { name: 'Continue the river expedition' }).tap();
	await expect(game).toContainText('Your unfinished signal is back on the board.');
	await expect(game.getByRole('button', { name: 'Slot 1: Leaf', exact: true })).toBeVisible();
	await expect(game.getByRole('button', { name: 'Slot 2: Wave', exact: true })).toBeVisible();
	for (const name of ['Sun', 'Leaf', 'Leaf']) {
		await game.getByRole('button', { name, exact: true }).tap();
	}
	await check.tap();
	await expect(feedback).toContainText('Use exactly 2 of this block: Wave.');
	await game.getByRole('button', { name: 'Slot 4: Leaf' }).focus();
	await page.keyboard.press('Enter');
	await game.getByRole('button', { name: 'Wave', exact: true }).focus();
	await page.keyboard.press('Space');
	await check.tap();
	await expect(game.getByRole('heading', { name: 'Signal Maker' })).toBeVisible();
	await expect(dialog.getByRole('button', { name: 'Open the archive' })).toBeVisible();
	await expect(game.getByRole('button', { name: 'Try a new blueprint' })).toBeFocused();
	await expect
		.poll(() => dialog.evaluate((el) => el.scrollWidth - el.clientWidth))
		.toBeLessThanOrEqual(1);

	await game.getByRole('button', { name: 'Try a new blueprint' }).tap();
	await expect(game).toHaveAttribute('data-round', '1');
	await expect(game.getByRole('button', { name: 'Slot 1: empty' })).toBeFocused();
	await page.keyboard.press('Escape');
	await page.reload();
	await expect(pin).toHaveAttribute('data-signal', 'lit');
	await expect(landing).toHaveAttribute('data-signal-landing', 'lit');
	await expect(journal).toContainText('4 of 5 chapters complete');
	await expect(journal).toContainText('Next stop: River Archive');
	await pin.tap();
	await expect(game).toHaveAttribute('data-round', '1');
	await page.keyboard.press('Escape');
	await page.getByLabel('Explorer age').selectOption('7-9');
	await expect(journal).toContainText('2 of 5 chapters complete');
	await expect(journal).toContainText('Next stop: Night ferry');
});
