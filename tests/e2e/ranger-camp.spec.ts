import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 360, height: 780 }, hasTouch: true });
test('ranger patrols require travel and equipment, persist once and unlock the Otter Guide', async ({
	page,
	context,
	baseURL
}) => {
	if (!baseURL) throw new Error('Expected a running atlas');
	await context.addCookies([{ name: 'locale', value: 'en', url: baseURL }]);
	await page.goto('/atlas?age=4-6#ranger-camp');
	const camp = page.getByRole('region', { name: 'River Ranger Camp' });
	const tile = (n: number) => camp.locator(`[data-cell="${n}"]`);
	const patrols = [
		{ role: 'scout', out: [1], back: [0], tool: 'Compass' },
		{ role: 'keeper', out: [1, 2, 5], back: [2, 1, 0], tool: 'Lantern' },
		{ role: 'botanist', out: [3, 6], back: [3, 0], tool: 'Magnifying glass' }
	];
	for (const [index, patrol] of [...patrols, patrols[0]].entries()) {
		await camp.locator(`[data-role="${patrol.role}"]`).tap();
		if (!index) {
			await tile(4).tap();
			await expect(camp).toContainText('Follow an adjacent land square.');
			await tile(0).focus();
			await page.keyboard.press('ArrowRight');
			await camp.getByRole('button', { name: 'Lantern', exact: true }).tap();
			await expect(camp).toContainText('Try another tool.');
		} else for (const n of patrol.out) await tile(n).tap();
		await camp.getByRole('button', { name: patrol.tool, exact: true }).tap();
		await expect(camp).toContainText('Return to camp');
		for (const n of patrol.back) await tile(n).tap();
		await expect(camp).toContainText(index === 3 ? 'Patrol complete' : 'Patch earned');
		await camp.getByRole('button', { name: 'Back to assignments' }).tap();
	}
	await page.reload();
	await expect(camp).toContainText('Merit patches · 3/3');
	await expect(camp).toContainText('Otter Guide patch');
	await expect
		.poll(() => camp.evaluate((el) => el.scrollWidth - el.clientWidth))
		.toBeLessThanOrEqual(1);
	await page.getByLabel('Explorer age').selectOption('10-12');
	await expect(camp).toContainText('Merit patches · 0/3');
	await camp.locator('[data-role="scout"]').tap();
	await expect(camp).toContainText('Field stops · 0/3');
});
