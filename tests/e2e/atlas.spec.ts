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
	await page.goto('/platform');
	const companion = page.getByRole('group', { name: 'Choose a companion' });
	await companion.getByRole('button', { name: 'Prism' }).click();
	await expect(companion.getByRole('button', { name: 'Prism' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await expectPageToFit(page);
	await page.screenshot({
		path: test.info().outputPath('ui/platform.png'),
		animations: 'disabled'
	});
	const suggestion = page.getByRole('complementary', { name: 'Your next stop' }).getByRole('link');
	const firstStop = (await suggestion.getAttribute('href')) ?? '';
	expect(firstStop).toMatch(/\/atlas\?place=/);
	await page.getByRole('button', { name: 'Spin the compass' }).click();
	await expect(suggestion).not.toHaveAttribute('href', firstStop);

	await page.getByRole('link', { name: 'Open the atlas', exact: true }).click();
	await expect(page).toHaveURL(/\/atlas$/);
	await expect(page.locator('#field-journal')).toBeVisible();
	await expect(page.locator('.walker [data-companion="crystal"]')).toBeVisible();
	await page.screenshot({ path: test.info().outputPath('ui/atlas.png'), animations: 'disabled' });
	await page
		.getByRole('group', { name: 'Choose a companion' })
		.getByRole('button', { name: 'Sprout' })
		.click();
	await expect(page.locator('.walker [data-companion="leaf"]')).toBeVisible();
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

	await page.goto('/platform');
	await page.getByLabel('Explorer age').selectOption('4-6');
	await expect(page.getByRole('link', { name: 'Open the atlas', exact: true })).toHaveAttribute(
		'href',
		/[?&]age=4-6(?:&|$)/
	);
	await expect(page.locator('a[href*="trail=moon-garden"]').first()).toHaveAttribute(
		'href',
		/[?&]age=4-6(?:&|#|$)/
	);
	await page
		.locator('#world')
		.getByRole('link', { name: /Observatory/ })
		.click();
	await expect(page).toHaveURL(/\/atlas\?.*place=observatory(?:&|$)/);
	await expect(page.getByLabel('Explorer age')).toHaveValue('4-6');
	expect(new URL(page.url()).searchParams.get('place')).toBe('observatory');
	expect(new URL(page.url()).searchParams.get('age')).toBe('4-6');
	const station = page.locator('[data-place="observatory"]').filter({
		has: page.getByRole('button', { name: 'Start expedition', exact: true })
	});
	const open = station.getByRole('button', { name: 'Start expedition', exact: true });
	await expect(open).toBeEnabled();
	await open.focus();
	await open.press('Enter');
	const expedition = page.getByRole('dialog');
	for (let star = 1; star <= 4; star++) {
		await expedition.getByRole('button', { name: `Star ${star}`, exact: true }).click();
	}
	await expedition.getByRole('button', { name: /Try ages 7.9/ }).click();
	await expect(expedition.locator('[data-coordinate="B4"]')).toBeVisible();
	await expect(expedition.getByText('Discovery made!', { exact: true })).toHaveCount(0);
	await page.keyboard.press('Escape');
	await expect(expedition).not.toBeVisible();
	await expect(page.getByLabel('Explorer age')).toHaveValue('7-9');
	expect(new URL(page.url()).searchParams.get('age')).toBeNull();
	await expect(open).toBeFocused();
});

test('new companions travel through the night map and give age-specific clues', async ({
	page
}) => {
	await page.goto('/atlas?age=4-6&place=observatory');
	const group = page.getByRole('group', { name: 'Choose a companion' });
	await group.getByRole('button', { name: 'Switch companions' }).click();
	await expect(page.locator('.walker [data-companion="compass"]')).toBeVisible();
	for (const [name, id] of [
		['Ripple', 'otter'],
		['Nova', 'owl'],
		['Dash', 'hare']
	]) {
		await group.getByRole('button', { name, exact: true }).click();
		await expect(page.locator(`.walker [data-companion="${id}"]`)).toBeVisible();
	}
	const toggle = page.getByRole('button', { name: 'Night map' });
	await toggle.click();
	await expect(page.locator('.atlas.night .moonlit')).toBeVisible();
	await page.reload();
	await expect(group.getByRole('button', { name: 'Dash', exact: true })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await expect(page.locator('.atlas.night .moonlit')).toHaveCSS('opacity', '1');
	await expect(page.locator('.station-art img')).toHaveAttribute('src', /observatory-night\.webp$/);
	await page
		.locator('.atlas-grid')
		.screenshot({ path: test.info().outputPath('ui/river-night.png'), animations: 'disabled' });
	await page
		.locator('[data-place="observatory"]')
		.getByRole('button', { name: 'Start expedition', exact: true })
		.click();
	const dialog = page.getByRole('dialog');
	const guide = dialog.getByRole('button', { name: 'Ask · Dash' });
	await guide.press('Enter');
	await expect(dialog.locator('.tip')).toHaveText('Say the next number and find its star.');
	await dialog.screenshot({
		path: test.info().outputPath('ui/river-guide.png'),
		animations: 'disabled'
	});
	await guide.click();
	await expect(dialog.locator('.tip')).toBeHidden();
	await page.keyboard.press('Escape');
	await toggle.click();
	await expect(toggle).toHaveAttribute('aria-pressed', 'false');
	await expect(page.locator('.station-art img')).toHaveAttribute('src', /observatory\.webp$/);
	await expectPageToFit(page);
});

test('sky crew can resume a flight and celebrate a medal', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/atlas?age=4-6#sky-harbour');
	const group = page.getByRole('group', { name: 'Choose a companion' });
	for (let i = 0; i < 2; i++)
		await group.getByRole('button', { name: 'Switch companions' }).click();
	for (const name of ['Gust', 'Poppy', 'Pip'])
		await group.getByRole('button', { name, exact: true }).click();
	const sky = page.locator('#sky-harbour');
	const click = (name: string) => sky.getByRole('button', { name, exact: true }).click();
	await sky.screenshot({ path: test.info().outputPath('ui/sky.png'), animations: 'disabled' });
	await sky.locator('[data-open=lift]').click();
	await click('High five!');
	await expect(sky.locator('.speech')).toHaveText('Lift off!');
	await sky.locator('.responses button').first().click();
	await expect(sky.locator('.tip')).toContainText('crates');
	for (const [index, n] of [2, 4, 5].entries()) {
		await expect(sky.locator('h2')).toContainText(index + 1 + '/3');
		for (let i = 0; i < n; i++) await click('Red balloons × 1 +');
		await click('Test it');
		await expect(sky.locator('.outcome')).toContainText('Spot on!');
		if (index === 0) {
			await page.reload();
			await sky.locator('[data-open=lift]').click();
		}
		if (index === 1) await click('Next puzzle');
	}
	await expect(sky.locator('h3')).toContainText('1/6');
	await click('Celebrate!');
	await expect(sky.locator('.celebrate [data-companion=panda]')).toBeVisible();
	await page.setViewportSize({ width: 320, height: 780 });
	await expectPageToFit(page);
});

test('pond games animate, respond to high fives and remember solved rounds', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await page.goto('/atlas?age=4-6#firefly-pond');
	const pond = page.locator('#firefly-pond');
	const click = async (name: string) => pond.getByRole('button', { name, exact: true }).click();
	await click('Firefly flight');
	await click('High five!');
	await expect(pond.locator('[data-pose="wave"]')).toBeVisible();
	await expect(pond.locator('.speech')).toHaveText('Teamwork!');
	await expect(pond.locator('[data-pose="idle"]')).toBeVisible();
	await click('Ask · Scout');
	await expect(pond.locator('[data-pose="lens"]')).toBeVisible();
	await click('Ask · Scout');
	await click('Fly');
	await expect(pond.locator('.outcome')).toContainText('Still short');
	await expect(pond.locator('[data-pose="lens"]')).toBeVisible();
	await pond.screenshot({ path: test.info().outputPath('ui/flight.png'), animations: 'disabled' });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	for (const n of [3, 5, 4]) {
		for (let i = 1; i < n; i++) await click('Jumps +');
		await click('Fly');
		await expect(pond.locator('.outcome')).toContainText('You did it!');
		if (n !== 4) await click('Next puzzle');
	}
	await expect(pond.getByRole('status')).toContainText('All three');
	await page.reload();
	await expect(pond.locator('[data-open="flight"]')).toContainText('★');
	await click('Lantern loops');
	await click('Beat 1');
	await click('Beat 3');
	await click('Play sequence');
	await expect(pond.locator('.outcome')).toContainText('You did it!');
	await pond.screenshot({
		path: test.info().outputPath('ui/lanterns.png'),
		animations: 'disabled'
	});
	await expectPageToFit(page);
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
		await expect(dialog.locator('[data-coordinate="A4"]')).toBeVisible();
		const challenge = dialog.locator('[data-round]');
		const firstSighting = dialog.locator('[data-star-survey]').getByRole('status').first();
		await expect(challenge).toHaveAttribute('data-round', '0');
		await expect(firstSighting).toContainText('A4');
		await expectPageToFit(page);
		// A correctly sized dialog can still conceal its own overflowing scroll content.
		expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
		for (const coordinate of ['A4', 'D2', 'B1', 'E3', 'C5']) {
			await dialog.locator(`[data-coordinate="${coordinate}"]`).tap();
		}
		await expect(dialog.getByText('Discovery made!', { exact: true })).toBeVisible();
		await dialog.getByRole('button', { name: 'Close expedition', exact: true }).tap();
		await expect(stamp).toContainText('Stamp collected');
		await expect(stamp.locator('[data-band="10-12"]')).toHaveAttribute('data-earned', 'true');
		await expect(stamp.locator('[data-band="4-6"]')).toHaveAttribute('data-earned', 'false');
		await page.reload();
		await expect(stamp).toContainText('Stamp collected');
		await expect(stamp.locator('[data-band="10-12"]')).toHaveAttribute('data-earned', 'true');
		await page
			.locator('[data-place="observatory"]')
			.getByRole('button', { name: 'Play again' })
			.tap();
		await expect(challenge).toHaveAttribute('data-round', '1');
		await expect(firstSighting).toContainText('D5');
		await dialog.getByRole('button', { name: 'Close expedition', exact: true }).tap();
		await age.selectOption('4-6');
		await expect(stamp.locator('[data-band="4-6"]')).toHaveAttribute('data-current', 'true');
		await page.locator('[data-place="observatory"]').getByRole('button').tap();
		for (let index = 1; index <= 4; index++) {
			await dialog.getByRole('button', { name: `Star ${index}`, exact: true }).tap();
		}
		await dialog.getByRole('button', { name: 'Close expedition', exact: true }).tap();
		await expect(stamp.locator('[data-band="4-6"]')).toHaveAttribute('data-earned', 'true');
		await expect(stamp.locator('[data-band="7-9"]')).toHaveAttribute('data-earned', 'false');
		await expect(journal.getByRole('status').filter({ hasText: 'Stamps collected' })).toHaveText(
			/1\s*\/\s*6/
		);
		await expectPageToFit(page);
	});
});
test('companions fit above the mobile title and keep their selection with reduced motion', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/platform');
	const party = page.getByRole('group', { name: 'Choose a companion' });
	await party.getByRole('button', { name: 'Prism' }).click();
	for (const width of [320, 375, 430, 640]) {
		await page.setViewportSize({ width, height: 812 });
		const bounds = await party.evaluate((el) =>
			[...el.querySelectorAll('.portrait,.tag')].map((node) => {
				const box = node.getBoundingClientRect();
				return [box.left, box.right, box.bottom];
			})
		);
		const title = await page.locator('.kicker').boundingBox();
		expect(bounds.length).toBe(6);
		for (const [left, right, bottom] of bounds) {
			expect(left).toBeGreaterThanOrEqual(0);
			expect(right).toBeLessThanOrEqual(width);
			expect(bottom).toBeLessThan(title!.y);
		}
	}
	await page.reload();
	await expect(party.getByRole('button', { name: 'Prism' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await page.getByRole('link', { name: 'Open the atlas', exact: true }).click();
	await expect(page.locator('.walker [data-companion="crystal"]')).toBeVisible();
	await page.locator('[data-site="garden"]').click();
	await expect(page.locator('.walker')).not.toHaveClass(/walking/);
});
