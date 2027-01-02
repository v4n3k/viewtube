import { expect, test } from '@playwright/test';
import { image, mockApi } from './watchFixtures';

test('a channel can be created with just a name', async ({ page }) => {
	await mockApi(page, 0);
	await page.route('**/api/channels', route =>
		route.fulfill({ status: 201, json: { id: 2 } }),
	);
	await page.goto('/create-channel');
	const name = page.getByRole('textbox', { name: 'Channel name', exact: true });
	await expect(name).toHaveAttribute('required', '');
	const form = page.getByRole('main').locator('form');
	await expect(form.locator('label')).toHaveText([
		'Channel name*',
		'Description',
	]);
	await expect(form).not.toContainText('(optional)');
	await expect(name).toHaveAccessibleDescription('0/50');
	const create = page.getByRole('button', { name: 'Create', exact: true });
	await create.click();
	await expect(page.getByText('Name is required')).toBeVisible();
	await name.fill('𐐀'.repeat(51));
	await expect(page.getByText('51/50')).toBeVisible();
	await create.click();
	await expect(
		page.getByText('Name must be at most 50 characters'),
	).toBeVisible();
	await name.fill('  🎬ёлка  ');
	await expect(page.getByText('5/50')).toBeVisible();
	await expect(form.locator('img')).toHaveCount(0);

	const submitted = page.waitForRequest('**/api/channels');
	await create.click();
	const request = await submitted;
	const body = await new Response(request.postData(), {
		headers: { 'Content-Type': request.headers()['content-type'] },
	}).formData();
	expect(Object.fromEntries(body)).toEqual({ name: '🎬ёлка', description: '' });
	await expect(page).toHaveURL(/\/channels\/2$/);
});

test('description counter follows validation and reset clears uploaded images', async ({
	page,
}) => {
	await page.setViewportSize({ width: 375, height: 812 });
	await mockApi(page, 6);
	await page.goto('/create-channel');
	const name = page.getByLabel('Channel name');
	await name.fill('Studio');
	const description = page.getByLabel('Description');
	await expect(description).not.toHaveAttribute('required');
	await expect(description).toHaveAccessibleDescription('0/1000');
	await description.fill('x'.repeat(1001));
	await expect(description).toHaveAccessibleDescription('1001/1000');
	await page.getByRole('button', { name: 'Create', exact: true }).click();
	await expect(
		page.getByText('Description must be at most 1000 characters'),
	).toBeVisible();
	await description.fill('  First\nSecond  ');
	await expect(description).toHaveAccessibleDescription('12/1000');
	const avatarInput = page.getByLabel('Upload avatar');
	const bounds = (await avatarInput.boundingBox())!;
	expect(bounds.height).toBe(bounds.width);
	const file = {
		mimeType: 'image/png',
		buffer: Buffer.from(image.split(',')[1], 'base64'),
	};
	await avatarInput.setInputFiles({ ...file, name: 'avatar.png' });
	await page
		.getByLabel('Upload banner')
		.setInputFiles({ ...file, name: 'banner.png' });
	await expect(page.getByAltText('Preview')).toHaveCount(2);
	expect((await avatarInput.boundingBox())!.height).toBe(bounds.width);
	await page.getByRole('button', { name: 'Remove avatar.png' }).click();
	await expect(page.getByAltText('Preview')).toHaveCount(1);
	await expect(page.getByText('Upload avatar', { exact: true })).toBeVisible();
	await expect(
		page.getByRole('button', { name: 'Remove banner.png' }),
	).toBeVisible();
	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(name).toHaveValue('');
	await expect(name).toHaveAccessibleDescription('0/50');
	await expect(description).toHaveAccessibleDescription('0/1000');
	await expect(page.locator('main form img')).toHaveCount(0);
});
