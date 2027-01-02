import { expect, test } from '@playwright/test';
import { list, mockApi, video } from './watchFixtures';

test('channel video tabs change the feed with clicks and arrow keys', async ({
	page,
}) => {
	await mockApi(page);
	await page.route('**/api/channels/2/videos?*', route => {
		const params = new URL(route.request().url()).searchParams;
		const title = params.get('sort') + ' page ' + params.get('page');
		return route.fulfill({ json: list([{ ...video, title }]) });
	});
	await page.goto('/channels/2');
	const panel = page.getByRole('tabpanel');
	const currentTab = page.getByRole('tab', { selected: true });
	await expect(currentTab).toHaveText('New');
	await expect(panel.getByRole('heading')).toHaveText('new page 1');

	await page.setViewportSize({ width: 320, height: 640 });
	const tabList = page.getByRole('tablist');
	expect(await tabList.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(
		true,
	);
	await expect(currentTab).toHaveCSS('height', '38px');

	await page.getByRole('tab', { name: 'Popular' }).click();
	await expect(page).toHaveURL('/channels/2?sort=popular');
	await expect(currentTab).toHaveText('Popular');
	await expect(panel.getByRole('heading')).toHaveText('popular page 1');

	await page.keyboard.press('ArrowRight');
	await expect(page).toHaveURL('/channels/2?sort=old');
	await expect(currentTab).toHaveText('Old');
	await expect(currentTab).toBeFocused();
	await expect(panel.getByRole('heading')).toHaveText('old page 1');

	await page.keyboard.press('ArrowRight');
	await expect(page).toHaveURL('/channels/2');
	await expect(currentTab).toHaveText('New');
	await expect(panel.getByRole('heading')).toHaveText('new page 1');
});

test('channel sort survives reload and returning from a video without extra history entries', async ({
	page,
}) => {
	await mockApi(page);
	await page.goto('/channels/2?ref=home&sort=unknown');
	const selected = page.getByRole('tab', { selected: true });
	await expect(selected).toHaveText('New');
	const length = await page.evaluate(() => history.length);
	await page.getByRole('tab', { name: 'Old' }).click();
	await expect(page).toHaveURL('/channels/2?ref=home&sort=old');
	expect(await page.evaluate(() => history.length)).toBe(length);
	await page.reload();
	await expect(selected).toHaveText('Old');
	await page.getByRole('link', { name: video.title }).click();
	await expect(page).toHaveURL('/videos/17');
	await page.goBack();
	await expect(selected).toHaveText('Old');
	await page.getByRole('tab', { name: 'New' }).click();
	await expect(page).toHaveURL('/channels/2?ref=home');
});

test('changing the channel sort keeps the scroll position', async ({
	page,
}) => {
	await mockApi(page);
	await page.setViewportSize({ width: 390, height: 720 });
	await page.route('**/api/channels/2/videos?*', route =>
		route.fulfill({
			json: list(
				Array.from({ length: 10 }, (_, id) => ({ ...video, id: id + 1 })),
			),
		}),
	);
	await page.goto('/channels/2');
	await expect(page.getByRole('tabpanel').getByRole('heading')).toHaveCount(10);
	const main = page.getByRole('main');
	await main.evaluate(el => (el.parentElement!.scrollTop = 90));
	await page.getByRole('tab', { name: 'Popular' }).click();
	await expect(page).toHaveURL('/channels/2?sort=popular');
	await expect(page.getByRole('tabpanel').getByRole('heading')).toHaveCount(10);
	await expect
		.poll(() => main.evaluate(el => el.parentElement!.scrollTop))
		.toBe(90);
});
