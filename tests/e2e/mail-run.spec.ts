import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 360, height: 780 }, hasTouch: true, reducedMotion: 'reduce' });
test('mail courier repairs a course and unlocks three posts and seals', async ({
	page,
	context,
	baseURL
}) => {
	if (!baseURL) throw new Error('Missing game URL');
	await context.addCookies([{ name: 'locale', value: 'en', url: baseURL }]);
	await page.goto('/atlas?age=4-6#mail-run');
	const game = page.getByRole('region', { name: 'Daugava Mail Run' });
	const post = (id: string) => game.locator(`[data-post="${id}"]`);
	const move = (d: string) => game.locator(`[data-direction="${d}"]`).tap();
	const equip = (g: string) => game.locator(`[data-gear="${g}"]`).tap();
	const go = () => game.getByRole('button', { name: 'Sail course', exact: true }).tap();
	await expect(post('mist')).toBeDisabled();
	await post('reed').tap();
	await move('west');
	await go();
	await expect(game).toContainText('The boat hit the bank.');
	await game.getByRole('button', { name: 'Adjust your course' }).tap();
	await move('east');
	await move('east');
	await move('south');
	await go();
	await expect(game).toContainText('New gear · Storm lantern');
	await game.getByRole('button', { name: 'All posts' }).last().tap();
	await post('mist').tap();
	await move('east');
	await go();
	await expect(game).toContainText('Equip this tool for this move Storm lantern');
	await game.getByRole('button', { name: 'Adjust your course' }).tap();
	await equip('lantern');
	await move('east');
	await move('east');
	await equip('pole');
	await move('south');
	await move('south');
	await go();
	await expect(game).toContainText('New gear · Folding mast');
	await game.getByRole('button', { name: 'All posts' }).last().tap();
	await post('arch').tap();
	await equip('mast');
	await move('east');
	await move('east');
	await equip('lantern');
	await move('south');
	await equip('pole');
	await move('south');
	await move('west');
	await move('west');
	await go();
	await expect(game).toContainText('Kingfisher seal earned.');
	await page.reload();
	await expect(game).toContainText('Post stamps · 3/3');
	await expect(game).toContainText('Kingfisher seals · 3/3');
	await expect
		.poll(() => game.evaluate((el) => el.scrollWidth - el.clientWidth))
		.toBeLessThanOrEqual(1);
	await page.getByLabel('Explorer age').selectOption('7-9');
	await expect(game).toContainText('Post stamps · 0/3');
	await expect(post('arch')).toBeDisabled();
});
