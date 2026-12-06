import { expect, test } from '@playwright/test';

test('the club homepage offers contact and class information in all languages and opens the platform', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 812 });
	await page.goto('/');
	for (const [locale, emailLabel, classes] of [
		['lv', 'E-pasts', 'Nodarbības'],
		['ru', 'Электронная почта', 'Занятия'],
		['en', 'Email', 'Classes']
	]) {
		await page.locator(`form.locale-switch button[value="${locale}"]`).click();
		await expect(page.locator('html')).toHaveAttribute('lang', locale);
		await expect(page.locator('#contact')).toContainText(emailLabel);
		await expect(page.locator('a[href="mailto:laimigiberni@inbox.lv"]')).toBeVisible();
		await page.locator('button.mobile-toggle').click();
		await page.locator('nav').getByRole('link', { name: classes, exact: true }).click();
		await expect(page).toHaveURL(/#classes$/);
		await expect(page.locator('.program-list article')).toHaveCount(4);
		await expect(page.locator('.wayfinder')).toHaveCount(0);
		await expect
			.poll(() =>
				page.evaluate(
					() => document.documentElement.scrollWidth - document.documentElement.clientWidth
				)
			)
			.toBeLessThanOrEqual(1);
	}
	await page.getByRole('link', { name: 'Enter the learning platform', exact: true }).click();
	await expect(page).toHaveURL(/\/platform$/);
	await expect(page.getByRole('button', { name: 'Spin the compass' })).toBeVisible();
});
