import { expect, test } from '@playwright/test';
import { channel, mockApi } from './watchFixtures';

test.use({ deviceScaleFactor: 2 });

test('a default channel shows the same initial in both headers and no banner space', async ({
	page,
}) => {
	await mockApi(page, channel.id);
	const name = '🚀_ёлка';
	await page.route('**/api/channels/2', route =>
		route.fulfill({
			json: {
				...channel,
				name,
				description: '',
				avatarUrl: null,
				bannerUrl: null,
			},
		}),
	);
	await page.goto('/channels/2');
	await expect(page.getByRole('heading', { name })).toBeVisible();
	const header = page.locator('main header');
	await expect(page.getByAltText('Channel banner')).toHaveCount(0);
	const avatar = header.locator('img');
	await expect(avatar).toHaveAttribute('src', /^data:image\/svg\+xml/);
	const src = (await avatar.getAttribute('src'))!;
	expect(decodeURIComponent(src)).toContain('>Ё</text>');
	await expect(
		page.getByRole('link', { name: 'Your channel' }).locator('img'),
	).toHaveAttribute('src', src);
	await avatar.evaluate(img => (img as HTMLImageElement).decode());
	expect((await avatar.boundingBox())!.y).toBe((await header.boundingBox())!.y);
});

for (const failure of ['timeout', 'error']) {
	test(`home avatar uses the original after a thumbnail ${failure}`, async ({
		page,
	}) => {
		await mockApi(page);
		let release!: () => void;
		const blocked = new Promise<void>(resolve => {
			release = resolve;
		});
		let requested = false;
		await page.route('**/_next/image?**', async route => {
			const query = new URL(route.request().url()).searchParams;
			if (query.get('url') !== '/media/avatars/2' || query.get('w') !== '96')
				return route.continue();
			requested = true;
			if (failure === 'timeout') await blocked;
			await route.fulfill({ status: 502 });
		});
		try {
			await page.goto('/', { waitUntil: 'domcontentloaded' });
			const avatar = page
				.getByRole('link', { name: 'Open channel Studio' })
				.locator('img');
			await expect(avatar).toHaveAttribute('src', '/media/avatars/2', {
				timeout: 10000,
			});
			expect(requested).toBe(true);
			await expect
				.poll(() =>
					avatar.evaluate(img => (img as HTMLImageElement).naturalWidth),
				)
				.toBeGreaterThan(0);
		} finally {
			release();
		}
	});
}
