import { expect, test } from '@playwright/test';
import { mockApi } from './watchFixtures';

test.use({ deviceScaleFactor: 2 });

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
