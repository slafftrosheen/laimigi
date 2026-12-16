import { expect, test, type BrowserContext, type Page } from '@playwright/test';

const fixture = 'http://127.0.0.1:54329';
const origin = 'http://127.0.0.1:4173';
const password = 'LocalOnlyPassword123!';

async function capture(page: Page, name: string) {
	const path = test.info().outputPath(`ui/${name}.png`);
	await page.screenshot({ path, fullPage: true });
	await test.info().attach(name, { path, contentType: 'image/png' });
}

async function english(context: BrowserContext) {
	await context.addCookies([
		{ name: 'locale', value: 'en', url: origin, httpOnly: true, sameSite: 'Lax' }
	]);
}

async function login(page: Page, role: 'parent' | 'teacher' | 'admin' | 'root_admin') {
	await page.goto('/auth/login');
	await page.getByLabel('Email', { exact: true }).fill(`${role}@example.test`);
	await page.getByLabel('Password', { exact: true }).fill(password);
	await page.getByRole('button', { name: 'Sign in', exact: true }).click();
	await expect(page).toHaveURL(/\/family$/);
	await expect(page.getByRole('heading', { name: 'Every hero starts here.' })).toBeVisible();
}

async function enterBeforeHydration(page: Page, path: string, fill: () => Promise<void>) {
	const entry = /\/runtime\/client\/entry\.js(?:\?|$)/;
	const { promise, resolve } = Promise.withResolvers<void>();
	await page.route(
		entry,
		async (route) => {
			await promise;
			await route.continue();
		},
		{ times: 1 }
	);
	try {
		const requested = page.waitForRequest(entry);
		await page.goto(path, { waitUntil: 'commit' });
		await requested;
		await fill();
	} finally {
		resolve();
	}
	await page.waitForLoadState('networkidle');
}

test.beforeEach(async ({ request, context }) => {
	const response = await request.post(`${fixture}/__test/reset`);
	expect(response.ok()).toBeTruthy();
	await english(context);
});

test('STEM constructor previews trial results and duplicates a question with independent answers', async ({
	page
}) => {
	await login(page, 'teacher');
	await page.goto('/studio/stem');
	await expect(page.locator('article.panel')).toHaveCount(99);
	await page
		.locator('#en article[data-collection=classic]')
		.last()
		.getByRole('button', { name: 'Create editable draft' })
		.click();
	await expect(page.locator('input[name=title]')).toHaveValue('A precision stop by the Daugava');
	await expect(page.locator('[data-block-id]')).toHaveCount(8);
	const previewButton = page.getByRole('button', { name: 'Preview step 5', exact: true });
	await previewButton.click();
	const panel = page.locator('.editor-preview');
	await expect(panel).toBeFocused();
	await panel.getByText('Compare two tests').click();
	for (const [name, row] of Object.entries({ A: [4, 0, 2], B: [0, 9, 0] })) {
		for (const [index, n] of row.entries())
			await panel.getByLabel(`${name} · Trial ${index + 1}`).fill(String(n));
	}
	await expect(panel.locator('output')).toHaveText('Mean · A 2 · B 3');
	await panel.getByText('Clear measurements').click();
	await expect(panel.locator('output')).toHaveText('Mean · A — · B —');
	await panel.getByText('Back to editing').click();
	await expect(previewButton).toBeFocused();
	await page.getByRole('button', { name: 'Duplicate step 3', exact: true }).click();
	await expect(page.locator('[data-block-id]')).toHaveCount(9);
	const blocks = JSON.parse(await page.locator('input[name=blocks]').inputValue());
	expect(blocks[3].id).not.toBe(blocks[2].id);
	expect(blocks[3].correct_option_id).not.toBe(blocks[2].correct_option_id);
	expect(blocks[3].correct_option_id).toBe(blocks[3].options[0].id);
	await page.getByRole('button', { name: 'Save changes', exact: true }).click();
	await expect(page.getByText('Material updated.', { exact: true })).toBeVisible();
	await page.reload();
	await expect(page.locator('[data-block-id]')).toHaveCount(9);
});

test('STEM mobile preview keeps Latvian content independent of the admin interface', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 812 });
	await login(page, 'admin');
	await page.goto('/studio/stem');
	await expect(page.locator('#lv article')).toHaveCount(33);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
	await page
		.locator('#lv article')
		.first()
		.getByRole('button', { name: 'Create editable draft' })
		.click();
	await expect(page.locator('input[name=title]')).toHaveValue('Tilts papīra zaķim');
	await page.getByRole('button', { name: 'Preview step 5', exact: true }).click();
	const panel = page.locator('.editor-preview');
	await expect(panel.locator('h2[lang=lv]')).toBeVisible();
	await panel.getByText('Compare two tests').click();
	await expect(panel.getByRole('spinbutton')).toHaveCount(2);
	await panel.getByLabel('A · Trial 1').fill('1');
	await panel.getByLabel('B · Trial 1').fill('3');
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
	await panel.screenshot({ path: test.info().outputPath('ui/stem-mobile.png') });
	await panel.getByRole('button', { name: /^Step 6:/ }).click();
	await expect(panel.getByText('Compare two tests')).toBeHidden();
	await panel.getByRole('button', { name: /^Step 5:/ }).click();
	await expect(panel.getByLabel('B · Trial 1')).toHaveValue('3');
});

test('STEM builder inserts a localized study and previews counters and timing without saves', async ({
	page
}) => {
	await login(page, 'admin');
	await page.goto('/studio/stem');
	await page.locator('#lv article[data-collection=classic]').first().getByRole('button').click();
	await expect(page.getByLabel('Investigation tool')).toBeEnabled();
	await page.getByRole('button', { name: 'Add investigation' }).click();
	const blocks = page.locator('[data-block-id]');
	await expect(blocks).toHaveCount(11);
	await expect(blocks.nth(8).locator('textarea')).toHaveValue(/Parādi A vai B/);
	await expect(page.getByRole('button', { name: 'Add investigation' })).toBeDisabled();
	await page.getByRole('button', { name: 'Remove step: 10', exact: true }).click();
	await expect(blocks).toHaveCount(10);
	await page.getByRole('button', { name: 'Restore last removed step' }).click();
	await expect(blocks).toHaveCount(11);
	const preview = page.getByRole('button', { name: 'Preview step 10', exact: true });
	await preview.click();
	const panel = page.locator('.editor-preview');
	await panel.getByRole('button', { name: 'Add one · A · Trial 1' }).click();
	await expect(panel.getByLabel('A · Trial 1 · Count')).toHaveValue('1');
	await panel.getByRole('button', { name: 'Subtract one · A · Trial 1' }).click();
	await expect(panel.getByLabel('A · Trial 1 · Count')).toHaveValue('0');
	await panel.getByText('Back to editing').click();
	await blocks.nth(9).getByLabel('Measurement tool').selectOption('s');
	await preview.click();
	await panel.getByRole('button', { name: 'Start timer · A · Trial 1' }).click();
	await expect(panel.getByRole('button', { name: 'Start timer · B · Trial 1' })).toBeDisabled();
	await panel.getByRole('button', { name: 'Stop · A · Trial 1' }).click();
	await expect(panel.getByLabel('A · Trial 1 · s')).not.toHaveValue('');
	await expect(panel.getByRole('button', { name: 'Save measurements' })).toHaveCount(0);
	await panel.getByText('Back to editing').click();
	await page.getByRole('button', { name: 'Save changes', exact: true }).click();
	await expect(page.getByText('Material updated.', { exact: true })).toBeVisible();
	await page.reload();
	await expect(blocks.nth(9).getByLabel('Measurement tool')).toHaveValue('s');
});

async function enterExperiment(page: Page, context: BrowserContext, answer: string) {
	const id = page.url().split('/').pop();
	await context.clearCookies();
	await english(context);
	await login(page, 'parent');
	const post = async (path: string, form: Record<string, string>) =>
		page.request.post(path, {
			headers: { Origin: origin, Accept: 'text/html' },
			form,
			maxRedirects: 0
		});
	expect(
		(
			await post('/family?/createHero', {
				nickname: 'Luna',
				age_band: '7-9',
				avatar: 'leaf',
				locale: 'en'
			})
		).status()
	).toBe(200);
	const hero = (await (await page.request.get(fixture + '/__test/state')).json()).children[0];
	expect((await post('/play/' + hero.id + '/enter', {})).status()).toBe(303);
	const url = '/learn/' + id;
	await page.goto(url);
	const click = async (name: string) => page.getByRole('button', { name, exact: true }).click();
	for (const [i, action] of [
		'I have read it',
		'I have tried it',
		'Check my answer',
		'I have read it'
	].entries()) {
		if (action === 'Check my answer') await page.getByText(answer, { exact: true }).click();
		await click(action);
		await expect(page.getByText(`${i + 1} of 8 steps saved`)).toBeVisible();
		// Native submissions resume at the next step. Enhanced ones show feedback first.
		if (await page.getByText(`Step ${i + 1} of 8`).isVisible()) await click('Next step');
	}

	return { click, url };
}

test('gear lesson saves an animated measurement and restores it', async ({ page, context }) => {
	test.setTimeout(80000);
	await login(page, 'teacher');
	await page.goto('/studio/stem?tool=gears&age_band=7-9');
	await page.locator('#en article button').click();
	await page.locator('[name=status]').selectOption('published');
	await page.getByRole('button', { name: 'Save changes', exact: true }).click();
	await expect(page.getByText('Material updated.', { exact: true })).toBeVisible();
	const { click } = await enterExperiment(page, context, 'Turns of A in each pair');
	await click('Gear works');
	await click('Teeth on A +');
	await click('Test it');
	await click('Record result · B1');
	await expect(page.locator('details [role=status]')).toHaveText('Measurements saved', {
		timeout: 10000
	});
	await page.reload();
	await expect(page.locator('input[name=reading]').nth(3)).toHaveValue('2');
});

test('pond lesson transfers animated trials into saved measurements', async ({ page, context }) => {
	test.setTimeout(80000);
	await login(page, 'teacher');
	await page.goto('/studio/stem?tool=flight&age_band=7-9');
	await page.locator('#en article button').click();
	await page.getByRole('button', { name: 'Preview step 5', exact: true }).click();
	await page.getByRole('button', { name: 'Firefly flight', exact: true }).click();
	await expect(page.locator('.board[data-game=flight]')).toBeVisible();
	await page.getByText('Back to editing').click();
	await page.locator('[name=status]').selectOption('published');
	await page.getByRole('button', { name: 'Save changes', exact: true }).click();
	await expect(page.getByText('Material updated.', { exact: true })).toBeVisible();
	const { click } = await enterExperiment(page, context, 'Number of jumps');
	await page.setViewportSize({ width: 375, height: 844 });
	await click('Firefly flight');
	await click('Jumps +');
	await click('Fly');
	await click('Record result · A1');
	await expect(page.locator('details [role=status]')).toHaveText('Measurements saved', {
		timeout: 10000
	});
	await page.reload();
	await expect(page.locator('input[name=reading]').first()).toHaveValue('2');
	await click('Lantern loops');
	await click('Beat 2');
	await click('Repeats +');
	await click('Play sequence');
	await click('Record result · B1');
	await expect(page.locator('details [role=status]')).toHaveText('Measurements saved', {
		timeout: 10000
	});
	await expect(page.locator('form figure.chart .row > span').first()).toHaveText('2');
	await expect(page.locator('input[name=reading]').nth(3)).toHaveValue('2');
	await page.screenshot({
		path: test.info().outputPath('ui/pond-trial.png'),
		animations: 'disabled'
	});
});

test('STEM spinners preserve partial draws and the notebook reopens the measured step', async ({
	page,
	context
}) => {
	test.setTimeout(80000);
	await login(page, 'teacher');
	await page.goto('/studio/stem');
	await page.getByRole('link', { name: 'Chance spinners' }).click();
	await expect(page.locator('article.panel')).toHaveCount(9);
	await page.getByRole('link', { name: '7–9', exact: true }).click();
	await expect(page.locator('article.panel')).toHaveCount(3);
	await page.locator('#en article button').click();
	const a = page.getByLabel('Sun slices A');
	const b = page.getByLabel('Sun slices B');
	await expect(a).toHaveValue('2');
	await expect(b).toHaveValue('6');
	await a.selectOption('8');
	await b.selectOption('0');
	await page.getByLabel('Spins per wheel per trial').selectOption('4');
	await page.getByRole('button', { name: 'Preview step 5', exact: true }).click();
	await page.getByRole('button', { name: 'Finish set A' }).click();
	await expect(page.locator('.score').first()).toContainText('Suns · 4');
	await page.getByText('Back to editing').click();
	await page.locator('[name=status]').selectOption('published');
	await page.getByRole('button', { name: 'Save changes', exact: true }).click();
	await expect(page.getByText('Material updated.', { exact: true })).toBeVisible();
	await page.reload();
	await expect(a).toHaveValue('8');
	await expect(b).toHaveValue('0');
	const { click } = await enterExperiment(page, context, 'Spin each wheel eight times');
	await page.setViewportSize({ width: 375, height: 812 });
	await click('Spin A');
	await expect(page.locator('details [role=status]')).toHaveText('Measurements saved', {
		timeout: 10000
	});
	await page.reload();
	await expect(page.locator('.score').first()).toContainText('Spins · 1/4');
	await expect(page.locator('form figure.chart')).toHaveCount(0);
	await click('Finish set A');
	await click('Finish set B');
	await expect(page.locator('form figure.chart .row > span')).toHaveText([
		'4',
		'0',
		'—',
		'—',
		'—',
		'—'
	]);
	await page.locator('.spinners').screenshot({ path: test.info().outputPath('ui/spinners.png') });
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
	await click('I have tried it');
	await expect(page.getByText('5 of 8 steps saved')).toBeVisible();
	await page.locator('header a[href^="/play/"]').first().click();
	await page.getByRole('link', { name: 'Learning progress', exact: true }).click();
	await page.getByLabel('Activity type').selectOption('reflection');
	await expect(page.locator('.dashboard dd')).toHaveText(['2', '0', '1 / 7']);
	const book = page.locator('.notebook');
	await expect(book.locator('.summary strong')).toHaveText(['1', '2', '1 / 3']);
	await book.getByRole('button', { name: 'Incomplete pairs' }).click();
	await book.locator('summary').click();
	await expect(book.locator('.record')).toContainText('4 Suns');
	await book.screenshot({ path: test.info().outputPath('ui/notebook.png') });
	await book.getByRole('link', { name: 'Reopen experiment' }).click();
	await expect(page.getByText('Step 5 of 8')).toBeVisible();
	await expect(page.locator('.score').last()).toContainText('Spins · 4/4');
});

test('STEM balance investigations save both settings and update private activity charts', async ({
	page,
	context
}) => {
	test.setTimeout(75000);
	await login(page, 'teacher');
	await page.goto('/studio/stem');
	await page.getByRole('link', { name: 'Balance beam' }).click();
	await expect(page.locator('article.panel')).toHaveCount(9);
	await page.getByRole('link', { name: '7–9', exact: true }).click();
	await expect(page.locator('article.panel')).toHaveCount(3);
	await page.locator('#en article button').click();
	const reach = page.getByLabel('Notches per side');
	await expect(reach).toHaveValue('3');
	await reach.selectOption('4');
	await page.getByRole('button', { name: 'Preview step 5', exact: true }).click();
	await expect(page.getByRole('button', { name: 'A · Distance from centre · 4' })).toBeEnabled();
	await page.getByText('Back to editing').click();
	await page.locator('[name=status]').selectOption('published');
	await page.getByRole('button', { name: 'Save changes', exact: true }).click();
	await expect(page.getByText('Material updated.', { exact: true })).toBeVisible();
	await page.reload();
	await expect(reach).toHaveValue('4');
	const { click } = await enterExperiment(page, context, 'Only the distance of B from the centre');
	await page.setViewportSize({ width: 375, height: 812 });
	await click('A · Weights · 3');
	await click('B · Weights · 1');
	await expect(page.locator('.outcome')).toHaveText('A tips down');
	await page.locator('.trials button').nth(1).click();
	await click('Copy previous trial');
	await click('B · Distance from centre · 3');
	await expect(page.locator('.outcome')).toHaveText('In balance');
	await expect(page.locator('details [role=status]')).toHaveText('Measurements saved', {
		timeout: 10000
	});
	await page.locator('.beam').screenshot({ path: test.info().outputPath('ui/beam.png') });
	await page.reload();
	await page.locator('.trials button').nth(1).click();
	await expect(page.locator('.formula').last()).toContainText('1 × 3 = 3');
	await expect(page.locator('form figure.chart .row > span')).toHaveText([
		'3',
		'1',
		'3',
		'3',
		'—',
		'—'
	]);
	await click('I have tried it');
	await expect(page.getByText('5 of 8 steps saved')).toBeVisible();
	await page.locator('header a[href^="/play/"]').first().click();
	await page.getByRole('link', { name: 'Learning progress', exact: true }).click();
	await expect(page.locator('.dashboard dd')).toHaveText(['5', '0', '1 / 7']);
	await page.getByRole('button', { name: '28 days' }).click();
	await expect(page.locator('.plot button')).toHaveCount(28);
	await page.locator('.plot button').first().click();
	await expect(page.locator('.detail')).toContainText('No steps recorded');
	await page.locator('.plot button').last().click();
	await expect(page.locator('.detail')).toContainText('One weight against three');
	await expect(page.locator('.pending')).toContainText('5 / 8');
	await expect(page.locator('.status-strip i').nth(1)).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
	await page.locator('.dashboard').screenshot({ path: test.info().outputPath('ui/progress.png') });
	await page.locator('.pending').click();
	await expect(page.getByText('Step 6 of 8')).toBeVisible();
});

test('STEM charts keep tutor labels and compare matching trials in saved results', async ({
	page,
	context
}) => {
	test.setTimeout(60000);
	await login(page, 'teacher');
	await page.goto('/studio/stem');
	await page.getByRole('link', { name: 'Data activities' }).click();
	await expect(page.locator('article.panel')).toHaveCount(9);
	await page.getByRole('link', { name: '7–9', exact: true }).click();
	await expect(page.locator('article.panel')).toHaveCount(3);
	await page.locator('#en article button').click();
	await expect(page.getByLabel('Name for A')).toHaveValue('Estimate');
	await page.getByLabel('Name for A').fill('My guess');
	await expect(page.getByLabel('Opening chart')).toHaveValue('gap');
	await page.getByLabel('Opening chart').selectOption('bars');
	await page.getByRole('button', { name: 'Preview step 5', exact: true }).click();
	await page.getByLabel('A · Trial 1 · cm').fill('7');
	const chart = page.getByRole('figure', { name: 'Measurement chart' });
	await expect(chart).toContainText('My guess');
	await expect(chart.getByRole('button', { name: 'Side by side' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await chart.getByText('Difference', { exact: true }).click();
	await expect(chart).toContainText('Enter A and B');
	await page.getByText('Back to editing').click();
	await page.locator('[name=status]').selectOption('published');
	await page.getByRole('button', { name: 'Save changes', exact: true }).click();
	await expect(page.getByText('Material updated.', { exact: true })).toBeVisible();
	await page.reload();
	await expect(page.getByLabel('Opening chart')).toHaveValue('bars');
	const { click } = await enterExperiment(
		page,
		context,
		'Line up one end with zero and read the other end'
	);
	await page.setViewportSize({ width: 375, height: 812 });
	for (const [name, value] of [
		['A · Trial 1', '12'],
		['B · Trial 1', '9.5'],
		['A · Trial 2', '0'],
		['B · Trial 2', '0']
	]) {
		await page.getByLabel(name + ' · cm').fill(value);
	}
	const live = page.locator('form figure.chart');
	await expect(live).toContainText('My guess');
	await expect(live.locator('.row span')).toHaveText(['12', '9.5', '0', '0', '—', '—']);
	await live.screenshot({ path: test.info().outputPath('ui/pairs.png') });
	await live.getByRole('button', { name: 'Difference' }).click();
	await expect(live.locator('.row > span')).toHaveText(['2.5', '0', '—']);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
	await click('I have tried it');
	await expect(page.getByText('5 of 8 steps saved')).toBeVisible();
	await page.reload();
	await page.getByText(/Saved results/).click();
	await expect(page.locator('.results figure .row span')).toHaveText([
		'12',
		'9.5',
		'0',
		'0',
		'—',
		'—'
	]);
	await page.locator('header a[href^="/play/"]').first().click();
	await expect(page.getByRole('figure', { name: /Recent lessons/ })).toContainText('5 / 8');
});

test('STEM grid activities filter, preview, save and reopen actual shapes', async ({
	page,
	context
}) => {
	test.setTimeout(60000);
	await login(page, 'teacher');
	await page.goto('/studio/stem');
	await page.getByRole('link', { name: 'Grid activities' }).click();
	await expect(page.locator('article.panel')).toHaveCount(9);
	await page.getByRole('link', { name: '7–9', exact: true }).click();
	await expect(page.locator('article.panel')).toHaveCount(3);
	await page.locator('#en article button').click();
	await expect(page.locator('input[name=title]')).toHaveValue('Turn the seedling tray');
	const unit = page.getByLabel('Measurement tool').nth(1);
	await expect(unit).toHaveValue('tiles');
	await unit.selectOption('fence');
	await page.getByRole('button', { name: 'Preview step 5', exact: true }).click();
	const studio = page.locator('.studio');
	await studio.getByText('Fill a rectangle').click();
	await studio.getByRole('button', { name: 'Fill 2 × 3' }).click();
	await expect(studio.locator('.chosen strong')).toHaveText('10');
	await page.getByText('Back to editing').click();
	await unit.selectOption('tiles');
	await page.locator('[name=status]').selectOption('published');
	await page.getByRole('button', { name: 'Save changes', exact: true }).click();
	await expect(page.getByText('Material updated.', { exact: true })).toBeVisible();
	const { click } = await enterExperiment(page, context, '4 × 2');
	await page.setViewportSize({ width: 375, height: 812 });
	await studio.getByText('Fill a rectangle').click();
	await click('Fill 2 × 3');
	await expect(studio.locator('.chosen strong')).toHaveText('6');
	await click('Design grid A2');
	await click('Copy from A1');
	await click('Row 1 · Column 1');
	await page.keyboard.press('ArrowRight');
	await expect(page.getByRole('button', { name: 'Row 1 · Column 2' })).toBeFocused();
	await expect(studio.locator('.chosen strong')).toHaveText('5');
	await click('Undo');
	await expect(studio.locator('.chosen strong')).toHaveText('6');
	await click('Clear this design');
	await click('Row 6 · Column 6');
	await expect(page.locator('details [role=status]')).toHaveText('Measurements saved', {
		timeout: 10000
	});
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
	await studio.screenshot({ path: test.info().outputPath('ui/design-grid.png') });
	await page.reload();
	await expect(studio.locator('.filled')).toHaveCount(6);
	await click('Design grid A2');
	await expect(page.getByRole('button', { name: 'Design grid A2' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await expect(page.getByRole('button', { name: 'Row 6 · Column 6' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await click('I have tried it');
	await expect(page.getByText('5 of 8 steps saved')).toBeVisible();
	await click('Next step');
	await page.getByText(/Saved results/).click();
	await expect(page.locator('.results')).toContainText('A · 6 · 1 · —');
	await click('Open step 5');
	await expect(studio.locator('.filled')).toHaveCount(6);
});

test('STEM trials resume after reloading and a stale tab cannot overwrite the saved revision', async ({
	page,
	context
}) => {
	test.setTimeout(60000);
	await login(page, 'teacher');
	await page.goto('/studio/stem');
	await page.getByRole('link', { name: '7–9', exact: true }).click();
	await expect(page.locator('#en article')).toHaveCount(11);
	await page.locator('#en article[data-collection=lab] button').click();
	await expect(page.locator('input[name=title]')).toHaveValue('A giant in the shadow theatre');
	const units = page.getByLabel('Measurement tool');
	await expect(units.nth(1)).toHaveValue('cm');
	await units.last().selectOption('count');
	await page.locator('[name=status]').selectOption('published');
	await page.getByRole('button', { name: 'Save changes', exact: true }).click();
	await expect(page.getByText('Material updated.', { exact: true })).toBeVisible();
	await page.reload();
	await expect(units.last()).toHaveValue('count');
	const { click, url } = await enterExperiment(page, context, 'Keep the torch and screen fixed');
	// A native submission can leave the learner on an action URL until the next reload.
	const hero = await page.locator('input[name=hero_id]').first().inputValue();
	await page.goto(url + '?/step&hero=' + hero);
	const a = page.getByLabel('A · Trial 1 · cm');
	const received = Promise.withResolvers<void>();
	const release = Promise.withResolvers<void>();
	await page.route(
		/\/learn\/[^?]+\?\/step/,
		async (route) => {
			received.resolve();
			await release.promise;
			await route.continue();
		},
		{ times: 1 }
	);
	await a.fill('14');
	await page.getByLabel('B · Trial 2 · cm').fill('0');
	await received.promise;
	await a.fill('14.5');
	release.resolve();
	await expect(page.locator('details [role=status]')).toHaveText('Measurements saved', {
		timeout: 10000
	});
	await expect(a).toBeFocused();
	await page.reload();
	await expect(a).toHaveValue('14.5');
	await expect(page.getByLabel('B · Trial 2 · cm')).toHaveValue('0');
	await expect(page.getByText('4 of 8 steps saved')).toBeVisible();
	const stale = await context.newPage();
	await stale.goto(url);
	await expect(stale.getByLabel('A · Trial 1 · cm')).toHaveValue('14.5');
	await a.fill('15');
	await click('I have tried it');
	await expect(page.getByText('5 of 8 steps saved')).toBeVisible();
	await stale.getByLabel('A · Trial 1 · cm').fill('13');
	await stale.getByRole('button', { name: 'Save measurements' }).click();
	await expect(stale.getByText(/Newer measurements exist/)).toBeVisible();
	await stale.close();
	await enterBeforeHydration(page, url, async () => {
		await expect(page.getByRole('button', { name: 'Previous step' })).toBeDisabled();
	});
	await expect(page.getByText('Step 6 of 8')).toBeVisible();
	await page.getByText(/Saved results/).click();
	await expect(page.locator('.results')).toContainText('A · 15');
	await click('Previous step');
	await expect(a).toHaveValue('15');
	await a.fill('16');
	await click('Next step');
	await expect(page.getByText('Step 6 of 8')).toBeVisible();
	await page.reload();
	await page.getByText(/Saved results/).click();
	await expect(page.locator('.results')).toContainText('A · 16');
	await click('Previous step');
	await click('Clear measurements');
	await click('Save measurements');
	await expect(page.locator('details [role=status]')).toHaveText('Measurements saved');
	await page.reload();
	await expect(page.getByText(/Saved results/)).toHaveCount(0);
});

test('family creates a hero, enters the world, completes a published lesson and keeps progress', async ({
	page,
	request
}) => {
	await login(page, 'parent');
	await enterBeforeHydration(page, '/family', async () => {
		await page.getByLabel('Hero nickname').fill('Comet');
		await page.getByLabel('Age league').selectOption('7-9');
		await page.getByLabel('Preferred learning language').selectOption('en');
		await page.locator('input[name="avatar"][value="owl"]').check();
	});
	await expect(page.getByLabel('Age league').first()).toHaveValue('7-9');
	await page.getByRole('button', { name: 'Create a hero', exact: true }).click();
	await expect(page.getByRole('heading', { name: 'Comet', exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Enter the world' }).click();
	await expect(page).toHaveURL(/\/play\/[a-f0-9-]+$/);
	await expect(page.locator('.walker [data-companion="owl"]')).toBeVisible();
	await page.locator('.atlas .light').click();
	await expect(page.locator('.atlas.night .moonlit')).toBeVisible();
	await capture(page, 'world-desktop');
	await page.setViewportSize({ width: 390, height: 844 });
	await capture(page, 'world-mobile');
	await page.getByRole('link', { name: /An observatory discovery/ }).click();
	await expect(
		page.getByRole('heading', { name: 'An observatory discovery', exact: true })
	).toBeVisible();
	await expect(page.locator('input[name="hero_id"]')).toHaveValue(/^[a-f0-9-]+$/);
	await page.locator('.lesson-player .trail-guide button[aria-expanded]').click();
	await expect(page.locator('.lesson-player .trail-guide img')).toHaveAttribute(
		'src',
		/-night\.webp$/
	);
	await expect(page.locator('.lesson-player .tip')).toBeVisible();
	await expect(page.locator('.trail-guide [data-companion="owl"]')).toBeVisible();
	await page.getByRole('button', { name: 'Complete this discovery', exact: true }).click();
	await expect(page.getByRole('button', { name: 'Completed', exact: true })).toBeDisabled();
	await page.reload();
	await expect(page.getByRole('button', { name: 'Completed', exact: true })).toBeDisabled();
	await expect(page.locator('.finished [data-companion="owl"].happy')).toBeVisible();
	await expect(page.locator('.lesson-player .trail-guide img')).toHaveAttribute(
		'src',
		/-night\.webp$/
	);
	await expect
		.poll(() =>
			page
				.locator('.lesson-player .trail-guide img')
				.evaluate((img: HTMLImageElement) => img.naturalWidth)
		)
		.toBeGreaterThan(0);
	await capture(page, 'completed-lesson-mobile');
	await expect(
		page.getByRole('figure', { name: 'New lesson awards' }).locator('.day strong')
	).toHaveText('1');
	const state = await (await request.get(`${fixture}/__test/state`)).json();
	expect(state.children).toHaveLength(1);
	expect(state.children[0]).toMatchObject({ age_band: '7-9', avatar: 'owl', locale: 'en' });
	expect(state.progress).toHaveLength(1);
	expect(state.progress[0].child_profile_id).toBe(state.children[0].id);
	expect(state.progress[0].status).toBe('completed');
});

test('a hero keeps atlas stamps across browsers and the family sees only its own progress', async ({
	page,
	browser,
	request
}) => {
	await login(page, 'parent');
	for (const nickname of ['Comet', 'Nova']) {
		const created = await page.request.post('/family?/createHero', {
			headers: { Origin: origin },
			form: { nickname, age_band: '4-6', avatar: 'compass', locale: 'en' }
		});
		expect(created.ok()).toBeTruthy();
	}
	await page.goto('/family');
	const comet = page
		.getByRole('article')
		.filter({ has: page.getByRole('heading', { name: 'Comet', exact: true }) });
	const nova = page
		.getByRole('article')
		.filter({ has: page.getByRole('heading', { name: 'Nova', exact: true }) });
	await expect(comet.getByRole('region', { name: 'Atlas progress' })).toContainText('0/6 stations');
	await expect(comet.locator('dd')).toHaveText([
		'0/3',
		'0/5',
		'0/5',
		'0/3',
		'0/2',
		'0/3',
		'0/3',
		'0/6'
	]);
	const siblingEntry = await nova.locator('form').first().getAttribute('action');
	expect(siblingEntry).toBeTruthy();
	const report = await nova.getByRole('link', { name: 'Learning progress' }).getAttribute('href');
	expect(report).toBeTruthy();
	expect((await page.request.get(report!)).status()).toBe(200);
	await comet.getByRole('button', { name: 'Enter the world' }).click();
	await expect(page.locator('[data-atlas-sync]')).toHaveAttribute('data-atlas-sync', 'saved');
	expect((await page.request.get(report!, { maxRedirects: 0 })).status()).toBe(303);

	// A temporary connection failure keeps the completed station and offers a retry.
	const journal = '**/journal';
	await page.route(journal, (route) => route.abort());
	await page.locator('[data-site="observatory"]').click();
	await page
		.locator('[data-place="observatory"]')
		.getByRole('button', { name: 'Start expedition' })
		.click();
	for (let star = 1; star <= 4; star += 1) {
		await page
			.getByRole('dialog')
			.getByRole('button', { name: `Star ${star}`, exact: true })
			.click();
	}
	await page.keyboard.press('Escape');
	await expect(page.locator('[data-atlas-sync]')).toHaveAttribute('data-atlas-sync', 'local');
	await expect(page.locator('[data-band-progress="4-6"]')).toContainText('1/6');
	await page.unroute(journal);
	await page.getByRole('button', { name: 'Retry sync' }).click();
	await expect(page.locator('[data-atlas-sync]')).toHaveAttribute('data-atlas-sync', 'saved');

	const denied = await page.request.post(siblingEntry!.replace(/\/enter$/, '/journal'), {
		headers: { Origin: origin },
		form: { marks: 'field-journal/school' }
	});
	expect(denied.status()).toBe(403);
	const state = await (await request.get(`${fixture}/__test/state`)).json();
	expect(state.atlasMarks.map((row: { mark: string }) => row.mark).sort()).toEqual([
		'field-journal/observatory',
		'field-mastery/observatory/4-6'
	]);
	expect(state.rewards).toHaveLength(0);

	// Simulate a returning hero with a locally filed survey from before sync.
	await page.evaluate(() => {
		const hero = location.pathname.split('/').at(-1);
		for (const station of ['school', 'library', 'tree', 'workshop', 'garden']) {
			localStorage.setItem(`laimigi/field-journal/v1/hero/${hero}/${station}`, '1');
		}
		for (const [collection, mark] of [
			['moon-garden', 'bloomed'],
			['river-beacon', 'lit'],
			['night-crossing', '4-6'],
			['signal-workshop', '4-6'],
			['river-archive', '4-6'],
			['river-survey', '4-6/0']
		]) {
			localStorage.setItem(`laimigi/${collection}/v1/hero/${hero}/${mark}`, '1');
		}
		localStorage.setItem('laimigi/river-survey/v1/guest/4-6/2', '1');
	});
	await page.reload();
	await expect(page.locator('[data-atlas-sync]')).toHaveAttribute('data-atlas-sync', 'saved');
	await expect(page.locator('#river-survey')).toContainText('1 of 3 surveys filed');
	await page.getByRole('button', { name: 'Open the River Survey' }).click();
	const dialog = page.getByRole('dialog', { name: 'River Survey' });
	await expect(dialog.getByRole('heading', { name: 'Ducks' })).toBeVisible();
	await dialog.getByRole('radio', { name: 'Reed bank' }).check();
	const saved = page.waitForResponse(
		(response) => response.url().endsWith('/journal') && response.status() === 200
	);
	await dialog.getByRole('button', { name: 'Check the survey' }).click();
	await expect(dialog.getByRole('heading', { name: 'Survey filed' })).toBeVisible();
	await saved;
	await page.keyboard.press('Escape');

	const sky = page.locator('#sky-harbour');
	await sky.locator('[data-open=lift]').click();
	for (let i = 0; i < 2; i++)
		await sky.getByRole('button', { name: 'Red balloons × 1 +', exact: true }).click();
	const flightSaved = page.waitForResponse(
		(response) =>
			response.url().endsWith('/journal') &&
			response.status() === 200 &&
			response.request().postData()?.includes('sky-harbour') === true
	);
	await sky.locator('.run').click();
	await flightSaved;

	const secondContext = await browser.newContext({ baseURL: origin });
	try {
		await english(secondContext);
		const second = await secondContext.newPage();
		await login(second, 'parent');
		const cards = second.getByRole('region', { name: 'Atlas progress' });
		await expect(cards.filter({ hasText: '1/6 stations' })).toHaveCount(1);
		await expect(cards.filter({ hasText: '0/6 stations' })).toHaveCount(1);
		await expect(cards.filter({ hasText: '1/6 stations' }).locator('dd')).toHaveText([
			'0/3',
			'0/5',
			'0/5',
			'2/3',
			'0/2',
			'1/3',
			'0/3',
			'0/6'
		]);
		await expect(cards.filter({ hasText: '0/6 stations' }).locator('dd')).toHaveText([
			'0/3',
			'0/5',
			'0/5',
			'0/3',
			'0/2',
			'0/3',
			'0/3',
			'0/6'
		]);
		await second
			.getByRole('article')
			.filter({ has: second.getByRole('heading', { name: 'Comet', exact: true }) })
			.getByRole('button', { name: 'Enter the world' })
			.click();
		await expect(second.locator('[data-atlas-sync]')).toHaveAttribute('data-atlas-sync', 'saved');
		await expect(second.locator('[data-band-progress="4-6"]')).toContainText('1/6');
		await expect(second.locator('#river-survey')).toContainText('2 of 3 surveys filed');
		await expect(second.locator('#sky-harbour [data-open=lift]')).toContainText('1/3');
		await second.getByRole('button', { name: 'Open the River Survey' }).click();
		await expect(second.locator('[data-survey-round="2"]')).toBeVisible();
	} finally {
		await secondContext.close();
	}
});

test('lesson coverage links to filtered lists and starts a draft for the selected group', async ({
	page
}) => {
	await login(page, 'admin');
	await page.goto('/studio');
	await page.getByRole('link', { name: 'Lesson coverage' }).click();
	await expect(page.locator('table tbody tr')).toHaveCount(9);
	await expect(page.locator('dd')).toHaveText(['1', '0', '8 / 9']);
	await capture(page, 'coverage-desktop');
	await page.getByRole('link', { name: 'English · 7–9 · Published (1)' }).click();
	await expect(page.locator('.studio-card h3')).toHaveText('An observatory discovery');
	await expect(page.locator('.studio-filters select[name=status]')).toHaveValue('published');
	await page.setViewportSize({ width: 320, height: 780 });
	await page.getByRole('link', { name: 'Lesson coverage' }).click();
	await expect(page.locator('table')).toHaveCount(3);
	await expect
		.poll(() => page.evaluate(() => document.documentElement.scrollWidth))
		.toBeLessThanOrEqual(320);
	await capture(page, 'coverage-mobile');
	await page.getByRole('link', { name: 'New draft for Latviešu, ages 4–6' }).click();
	const editor = page.locator('#new-material');
	await expect(editor.getByLabel('Content language')).toHaveValue('lv');
	await expect(editor.getByLabel('Age league')).toHaveValue('4-6');
	await editor.getByLabel('Title', { exact: true }).fill('Pavasaris');
	await editor.getByLabel('Lesson overview').fill('Nosauc trīs pavasara pazīmes.');
	await editor.getByRole('button', { name: 'Create draft' }).click();
	await expect(page).toHaveURL(/\/studio\/[a-f0-9-]+$/);
	await page.goto('/studio/coverage');
	await expect(page.locator('dd')).toHaveText(['1', '1', '8 / 9']);
	await page.getByRole('link', { name: 'Latviešu · 4–6 · Draft (1)' }).click();
	await expect(page.locator('.studio-card h3')).toHaveText('Pavasaris');
});

test('curriculum admin can filter materials, clear an empty result and cannot manage users', async ({
	page
}) => {
	await login(page, 'admin');
	await page.goto('/studio');
	const filters = page.getByRole('form', { name: 'Filter materials' });
	const submit = filters.getByRole('button');
	const lesson = page.getByRole('heading', { name: 'An observatory discovery' });
	await expect(lesson).toBeVisible();
	await filters.getByLabel('Status').selectOption('draft');
	await submit.click();
	await expect(page.getByText('No materials match these filters.')).toBeVisible();
	await expect(lesson).toHaveCount(0);
	await filters.getByLabel('Status').selectOption('published');
	await filters.getByLabel('Content language').selectOption('en');
	await filters.getByLabel('Age league').selectOption('7-9');
	await filters.getByLabel('Learning place').selectOption('observatory');
	await submit.click();
	await expect(lesson).toBeVisible();
	await page.reload();
	await expect(filters.getByLabel('Learning place')).toHaveValue('observatory');
	await filters.getByLabel('Age league').selectOption('4-6');
	await submit.click();
	await expect(lesson).toHaveCount(0);
	await filters.getByRole('link', { name: 'Clear filters' }).click();
	await expect(lesson).toBeVisible();
	await expect(filters.getByLabel('Age league')).toHaveValue('');
	expect((await page.request.get('/admin/users')).status()).toBe(403);
});

test('studio pagination preserves the draft filter and never repeats a lesson', async ({
	page
}) => {
	await login(page, 'admin');
	for (let i = 1; i <= 21; i++) {
		const result = await page.request.post('/studio?/create', {
			headers: { Origin: origin, Accept: 'text/html' },
			maxRedirects: 0,
			form: {
				title: `River activity ${i}`,
				body: 'Explore the river with your family.',
				locale: 'en',
				age_band: '7-9',
				location: 'garden'
			}
		});
		expect(result.status()).toBe(303);
	}
	await page.goto('/studio?status=draft&locale=en');
	const cards = page.locator('.studio-card h3');
	await expect(cards).toHaveCount(20);
	const first = await cards.allTextContents();
	await page.getByRole('link', { name: 'Next page' }).click();
	await expect(cards).toHaveCount(1);
	await expect(cards.first()).toHaveText(/^River activity /);
	expect(first).not.toContain(await cards.first().textContent());
	await expect(
		page.getByRole('form', { name: 'Filter materials' }).getByLabel('Status')
	).toHaveValue('draft');
	await page.getByRole('link', { name: 'Previous page' }).click();
	await expect(cards).toHaveText(first);
});

test('teacher creates a draft, edits it and publishes the reviewed material', async ({
	page,
	request
}) => {
	await login(page, 'teacher');
	await enterBeforeHydration(page, '/studio', async () => {
		const editor = page.locator('#new-material');
		await page.getByLabel('Title', { exact: true }).fill('Shapes around us');
		await page
			.getByLabel('Short description', { exact: true })
			.fill('An observation activity for the workshop.');
		await page
			.getByLabel('Lesson overview', { exact: false })
			.fill('Find three shapes around the room. Compare them with a grown-up.');
		await editor.getByLabel('Content language').selectOption('en');
		await editor.getByLabel('Age league').selectOption('7-9');
		await editor.getByLabel('Learning place').selectOption('workshop');
	});
	await page.getByRole('button', { name: 'Create draft', exact: true }).click();
	await expect(page).toHaveURL(/\/studio\/[a-f0-9-]+$/);
	await expect(page.getByLabel('Title', { exact: true })).toHaveValue('Shapes around us');
	let state = await (await request.get(`${fixture}/__test/state`)).json();
	expect(
		state.lessons.find((item: { title: string }) => item.title === 'Shapes around us').status
	).toBe('draft');
	await enterBeforeHydration(page, new URL(page.url()).pathname, async () => {
		await page.getByLabel('Title', { exact: true }).fill('Shapes: look and compare');
		await page.getByLabel('Status').selectOption('published');
	});
	await expect(page.getByLabel('Status')).toHaveValue('published');
	await page.getByRole('button', { name: 'Save changes', exact: true }).click();
	await expect(page.getByText('Material updated.', { exact: true })).toBeVisible();
	await page.reload();
	await expect(page.getByLabel('Title', { exact: true })).toHaveValue('Shapes: look and compare');
	await expect(page.getByLabel('Status')).toHaveValue('published');
	await capture(page, 'teacher-published-material');
	state = await (await request.get(`${fixture}/__test/state`)).json();
	expect(
		state.lessons.find((item: { title: string }) => item.title === 'Shapes: look and compare')
			.status
	).toBe('published');
	await page.goto('/learn');
	await expect(page.getByRole('link', { name: /Shapes: look and compare/ })).toBeVisible();
});

test('root saves an encrypted provider key without echoing it and can remove it', async ({
	page,
	request
}) => {
	await login(page, 'root_admin');
	const provider = page.getByRole('region', { name: 'OpenRouter', exact: true });
	const dummyKey = 'local-only-provider-key-do-not-use-1234';
	await enterBeforeHydration(page, '/admin/ai', async () => {
		await provider.getByLabel('API key').fill(dummyKey);
		await provider.getByLabel('Model ID').fill('openai/test-model');
		await provider.getByLabel('Enable this provider').check();
	});
	await expect(provider.getByLabel('Model ID')).toHaveValue('openai/test-model');
	await expect(provider.getByLabel('Enable this provider')).toBeChecked();
	const savedResponse = page.waitForResponse(
		(response) =>
			response.url().includes('/admin/ai?/save') && response.request().method() === 'POST'
	);
	await provider.getByRole('button', { name: 'Save changes', exact: true }).click();
	expect(await (await savedResponse).text()).not.toContain(dummyKey);
	await expect(page.getByText('Provider settings saved.', { exact: true })).toBeVisible();
	await expect(provider.getByText('A key is saved', { exact: true })).toBeVisible();
	await expect(provider.getByLabel('API key')).toHaveValue('');
	await page.reload();
	expect(await page.content()).not.toContain(dummyKey);
	await expect(provider.getByText('•••• 1234')).toBeVisible();
	await capture(page, 'root-provider-settings');
	let state = await (await request.get(`${fixture}/__test/state`)).json();
	expect(state.encryptedProviders).toEqual(['openrouter']);
	expect(JSON.stringify(state)).not.toContain(dummyKey);
	await provider.locator('summary').filter({ hasText: 'Remove saved key' }).click();
	await provider.locator('details input[type="checkbox"]').check();
	await provider.getByRole('button', { name: 'Remove saved key', exact: true }).click();
	await expect(provider.getByText('No key saved', { exact: true })).toBeVisible();
	await expect(provider.getByLabel('Enable this provider')).not.toBeChecked();
	state = await (await request.get(`${fixture}/__test/state`)).json();
	expect(state.encryptedProviders).toEqual([]);
	expect(
		state.providers.find((item: { provider: string }) => item.provider === 'openrouter').enabled
	).toBe(false);
});

test('parent cannot open root administration or call staff AI, and cross-origin mutations are rejected', async ({
	page,
	request
}) => {
	await login(page, 'parent');
	const forbidden = await page.goto('/admin/ai');
	expect(forbidden?.status()).toBe(403);
	const aiResponse = await page.request.post('/api/ai/draft', {
		headers: { Origin: origin },
		data: { provider: 'openai', prompt: 'A learning activity', locale: 'en', age_band: '7-9' },
		maxRedirects: 0
	});
	expect(aiResponse.status()).toBe(403);
	const crossSite = await page.request.post('/family?/createHero', {
		headers: { Origin: 'https://untrusted.example.test' },
		form: { nickname: 'Injected', age_band: '7-9', avatar: 'leaf', locale: 'en' },
		maxRedirects: 0
	});
	expect(crossSite.status()).toBe(403);
	const state = await (await request.get(`${fixture}/__test/state`)).json();
	expect(state.children).toEqual([]);
	expect(state.encryptedProviders).toEqual([]);
});

test('invalid login stays signed out and protected routes redirect to login', async ({ page }) => {
	await page.goto('/auth/login');
	await page.getByLabel('Email', { exact: true }).fill('parent@example.test');
	await page.getByLabel('Password', { exact: true }).fill('WrongPassword123!');
	await page.getByRole('button', { name: 'Sign in', exact: true }).click();
	await expect(
		page.getByText('The email or password is not correct.', { exact: true })
	).toBeVisible();
	await expect(page).toHaveURL(/\/auth\/login/);
	await page.goto('/family');
	await expect(page).toHaveURL(/\/auth\/login\?next=/);
	await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible();
});
