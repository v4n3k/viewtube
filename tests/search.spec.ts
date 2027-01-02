import { expect, test } from '@playwright/test';
import { channel, list, mockApi, video } from './watchFixtures';

test('header searches both catalogs and restores the query on navigation', async ({
	page,
}) => {
	await mockApi(page);
	const term = 'Кино & C++';
	await page.route('**/api/videos?*', route => {
		const params = new URL(route.request().url()).searchParams;
		const q = params.get('q');
		if (!q) return route.fallback();
		if (q !== term) return route.fulfill({ json: list([]) });
		const currentPage = Number(params.get('page'));
		const item =
			currentPage === 1 ? video : { ...video, id: 18, title: 'Second video' };
		return route.fulfill({
			json: { ...list([item]), currentPage, totalPages: 2, totalItems: 2 },
		});
	});
	await page.route('**/api/channels?*', route => {
		const params = new URL(route.request().url()).searchParams;
		if (params.get('q') !== term) return route.fulfill({ json: list([]) });
		const currentPage = Number(params.get('page'));
		const item =
			currentPage === 1
				? channel
				: { ...channel, id: 3, name: 'Another studio' };
		return route.fulfill({
			json: { ...list([item]), currentPage, totalPages: 2, totalItems: 2 },
		});
	});
	await page.goto('/');
	const input = page.getByRole('searchbox');
	await input.fill('   ');
	await input.press('Enter');
	await expect(page).toHaveURL('/');
	await input.fill('  ' + term + '  ');
	await input.press('Enter');
	await expect(page).toHaveURL(
		'/results?' + new URLSearchParams({ search_query: term }),
	);
	await expect(input).toHaveValue(term);
	await expect(page.getByRole('link', { name: video.title })).toBeVisible();
	await page.getByRole('main').evaluate(main => {
		const container = main.parentElement!;
		container.scrollTop = container.scrollHeight;
	});
	await expect(page.getByRole('link', { name: 'Second video' })).toBeVisible();
	await page.getByRole('button', { name: 'Show more channels' }).click();
	await expect(
		page.getByRole('link', { name: 'Another studio', exact: true }),
	).toHaveAttribute('href', '/channels/3');
	await input.fill('no match');
	await page.getByRole('button', { name: 'Search', exact: true }).click();
	await expect(page.getByText(/No videos or channels found/)).toBeVisible();
	await expect(page.getByText(video.title)).toHaveCount(0);
	await page.goBack();
	await expect(input).toHaveValue(term);
	await page.reload();
	await expect(input).toHaveValue(term);
	await page.getByRole('link', { name: 'Open channel Studio' }).first().click();
	await expect(page).toHaveURL('/channels/2');
	await page.goBack();
	await expect(input).toHaveValue(term);
	await page.getByRole('link', { name: video.title }).click();
	await expect(page).toHaveURL('/videos/17');
});

test('a direct search link can return only videos', async ({ page }) => {
	await mockApi(page);
	await page.route('**/api/videos?*', route =>
		route.fulfill({ json: list([video]) }),
	);
	await page.route('**/api/channels?*', route =>
		route.fulfill({ json: list([]) }),
	);
	await page.goto('/results?search_query=Guest');
	await expect(page.getByRole('searchbox')).toHaveValue('Guest');
	await expect(page.getByRole('link', { name: video.title })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Channels' })).toHaveCount(0);
});

test('empty links, channel-only results and retry work on narrow screens', async ({
	page,
}) => {
	await mockApi(page);
	await page.setViewportSize({ width: 320, height: 640 });
	await page.route('**/api/videos?*', route =>
		route.fulfill({ json: list([]) }),
	);
	let failed = true;
	await page.route('**/api/channels?*', route =>
		failed
			? route.fulfill({ status: 400, json: { error: 'Try again' } })
			: route.fulfill({ json: list([channel]) }),
	);
	await page.goto('/results?search_query=%20');
	await expect(
		page.getByRole('heading', { name: 'Search for videos and channels' }),
	).toBeVisible();
	await page.getByRole('searchbox').fill('Studio');
	await page.getByRole('button', { name: 'Search', exact: true }).click();
	await expect(page.getByRole('main').getByRole('alert')).toContainText(
		'Try again',
	);
	failed = false;
	await page.getByRole('button', { name: 'Retry' }).click();
	await expect(
		page.getByRole('link', { name: 'Open channel Studio' }),
	).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Videos' })).toHaveCount(0);
	await expect(page.getByText(/No videos or channels found/)).toHaveCount(0);
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth),
	).toBeLessThanOrEqual(320);
});

test('live suggestions support keyboard navigation and removable guest history', async ({
	page,
}) => {
	await mockApi(page);
	await page.setViewportSize({ width: 320, height: 640 });
	await page.route('**/api/search/suggestions?*', route =>
		route.fulfill({
			json: {
				terms: ['Minecraft survival'],
				channels: [channel],
				videos: [video],
			},
		}),
	);
	await page.goto('/');
	const input = page.getByRole('searchbox');
	await input.fill('mine');
	const listbox = page.getByRole('listbox');
	await expect(listbox.getByRole('option')).toHaveCount(3);
	await input.press('Escape');
	await expect(listbox).toBeHidden();
	await input.click();
	await input.press('ArrowDown');
	await input.press('Enter');
	await expect(page).toHaveURL('/results?search_query=Minecraft+survival');
	await expect(input).toHaveValue('Minecraft survival');
	await input.fill('');
	await page.getByRole('button', { name: 'Remove Minecraft survival' }).click();
	await expect(listbox).toBeHidden();
	await input.fill('mine');
	await expect(listbox.getByRole('option')).toHaveCount(3);
	await input.press('ArrowUp');
	await input.press('Enter');
	await expect(page).toHaveURL('/videos/17');
});

test('correction preserves the typed query and supports literal search', async ({
	page,
}) => {
	await mockApi(page);
	await page.route('**/api/videos?*', route =>
		route.fulfill({
			json: list(
				new URL(route.request().url()).searchParams.has('literal')
					? []
					: [{ ...video, title: 'Minecraft survival' }],
			),
		}),
	);
	await page.route('**/api/channels?*', route =>
		route.fulfill({ json: list([]) }),
	);
	await page.goto('/results?search_query=minecrfat');
	await page.getByRole('link', { name: /Search only for/ }).click();
	await expect(page.getByRole('searchbox')).toHaveValue('minecrfat');
	await expect(page.getByText(/No videos or channels found/)).toBeVisible();
});
