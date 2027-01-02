import { test, expect, type Page } from '@playwright/test';
import {
	channel,
	image,
	list,
	mockApi,
	serveClip,
	video,
} from './watchFixtures';

test('cached public previews stop being served after hiding a video', async ({
	request,
}) => {
	const preview = '/media/previews/17';
	const optimizer = `/_next/image?url=${encodeURIComponent(preview)}&w=640&q=75`;
	const response = await request.get(optimizer, {
		headers: { Accept: 'image/webp' },
	});
	expect(response.status()).toBe(200);
	expect(response.headers()['content-type']).toBe('image/webp');
	const source = 'http://127.0.0.1:4327/api' + preview;
	await request.patch(source);
	try {
		expect((await request.get(preview)).status()).toBe(404);
		const hidden = await request.get(optimizer, {
			headers: { Accept: 'image/webp' },
		});
		expect(hidden.status()).toBe(404);
	} finally {
		await request.patch(source);
	}
});

function mockSecondRecommendation(
	page: Page,
	overrides: Partial<typeof video>,
) {
	return page.route('**/api/videos?*', route =>
		route.fulfill({
			json: {
				items: [{ ...video, id: 18, ...overrides }],
				currentPage: 2,
				totalPages: 2,
				totalItems: 2,
			},
		}),
	);
}

test('recommendations keep their server time and use browser time for later pages', async ({
	page,
}) => {
	await mockApi(page);
	// A one-hour skew makes using the wrong clock visible in both cards.
	const browserNow = Date.now() - 3_600_000;
	await page.clock.setFixedTime(new Date(browserNow));
	await mockSecondRecommendation(page, {
		createdAt: new Date(browserNow - 5 * 60_000).toISOString(),
	});

	const response = await page.goto('/');
	expect(await response?.text()).toMatch(/<time\b[^>]*>2 hours ago<\/time>/);
	await expect(page.locator('time')).toHaveText([
		'2 hours ago',
		'5 minutes ago',
	]);
	expect(await page.pageErrors()).toEqual([]);
});

test('relative time stays fixed until the card mounts again', async ({
	page,
}) => {
	await mockApi(page);
	const now = new Date('2026-03-01T12:00:00Z');
	await page.clock.install({ time: now });
	const createdAt = new Date(now.getTime() - 150_000).toISOString();
	await page.route('**/channels/2/videos?*', route =>
		route.fulfill({ json: list([{ ...video, createdAt }]) }),
	);
	await page.goto('/channels/2');
	const timestamp = page
		.getByRole('listitem')
		.filter({ hasText: video.title })
		.locator('time');
	await expect(timestamp).toHaveText('2 minutes ago');
	await page.clock.fastForward(60_000);
	await expect(timestamp).toHaveText('2 minutes ago');
	await page.reload();
	await expect(timestamp).toHaveText('3 minutes ago');
});

test('a guest sees public video and channel without a local channel', async ({
	page,
}) => {
	const { threads } = await mockApi(page);
	await page.goto('/videos/17');
	await expect(page.getByRole('heading', { name: video.title })).toBeVisible();
	await expect(page.getByText('Thread 45')).toBeVisible();
	expect(threads).toEqual([]);
	await expect(page.getByPlaceholder('Add comment...')).toHaveCount(0);
	const like = page.getByRole('button', { name: 'Like, 12,300 likes' });
	await expect(like).toHaveText('12.3K');
	await expect(like).toHaveAttribute('title', '12,300 likes');
	const dialog = page.getByRole('dialog', { name: 'Sign in to continue' });
	for (const name of ['Like, 12,300 likes', 'Dislike', 'Save', 'Subscribe']) {
		const button = page.getByRole('button', { name, exact: true });
		await button.click();
		await dialog.getByRole('button', { name: 'Cancel' }).click();
		await expect(button).toBeFocused();
		await expect(button).toHaveAttribute('aria-pressed', 'false');
	}
	await page.goto('/channels/2');
	await expect(page.getByRole('heading', { name: 'Studio' })).toBeVisible();
	const card = page.getByRole('listitem').filter({ hasText: video.title });
	const tint = card.locator(':scope > span[aria-hidden="true"]');
	await expect(card).toHaveCSS('--accent-color', video.accentColor);
	await expect(card.getByRole('link', { name: video.title })).toHaveAttribute(
		'href',
		'/videos/17',
	);
	await expect(
		card.getByRole('link', { name: 'Open channel Studio' }),
	).toHaveCount(0);
	await expect(card.getByText(channel.name, { exact: true })).toHaveCount(0);
	await expect(card.locator('time')).toHaveAttribute(
		'datetime',
		new Date(video.createdAt).toISOString(),
	);
	await card.hover();
	await expect(tint).not.toHaveCSS('opacity', '0');
});

test('guest can sign in from a channel subscription prompt', async ({
	page,
}) => {
	await mockApi(page);
	await page.goto('/channels/2');
	await page.getByRole('button', { name: 'Subscribe', exact: true }).click();
	await page.getByRole('dialog').getByRole('link', { name: 'Sign in' }).click();
	await expect(page).toHaveURL(/\/auth\/sign-in$/);
});

test('viewer without a channel can create one from video actions', async ({
	page,
}) => {
	await mockApi(page, 0);
	await page.goto('/videos/17');
	await page.getByRole('button', { name: 'Save', exact: true }).click();
	await page
		.getByRole('dialog')
		.getByRole('link', { name: 'Create channel' })
		.click();
	await expect(page).toHaveURL(/\/create-channel$/);
});

test('channel description handles expansion independently', async ({
	page,
}) => {
	await mockApi(page);
	await page.route('**/api/channels/2', route =>
		route.fulfill({
			json: { ...channel, description: 'First line\nSecond line\nThird line' },
		}),
	);
	await page.goto('/channels/2');
	const more = page.getByRole('button', { name: 'Show more' });
	const less = page.getByRole('button', { name: 'Show less' });
	await more.click();
	await expect(less).toHaveAttribute('aria-expanded', 'true');
	await less.click();
	await expect(more).toHaveAttribute('aria-expanded', 'false');
});

for (const hideText of [false, true]) {
	test(`collapsing a video description ${hideText ? 'returns to the title when the text disappears' : 'keeps the scroll position while text remains visible'}`, async ({
		page,
	}) => {
		await mockApi(page);
		await page.emulateMedia({
			reducedMotion: hideText ? 'no-preference' : 'reduce',
		});
		await page.route('**/api/videos/17', route =>
			route.fulfill({
				json: { ...video, description: 'Description line\n'.repeat(12) },
			}),
		);
		// Leave enough content below the description to avoid automatic scroll clamping.
		await page.route('**/api/comments/17?*', route =>
			route.fulfill({
				json: list(
					Array.from({ length: 20 }, (_, id) => ({
						id: id + 1,
						videoId: video.id,
						channel,
						parentCommentId: null,
						text: 'Comment ' + id,
						repliesCount: 0,
						createdAt: video.createdAt,
					})),
				),
			}),
		);
		await page.goto('/videos/17');
		await expect(page.getByText('Comment 19')).toBeVisible();
		const description = page.getByRole('region', { name: 'Video description' });
		const text = description.locator('p');
		const more = description.getByRole('button', { name: 'Show more' });
		const less = description.getByRole('button', { name: 'Show less' });
		const title = page.getByRole('heading', { name: video.title });
		const titleOffset = () =>
			title.evaluate(
				el =>
					el.getBoundingClientRect().top -
					el.closest('main')!.parentElement!.getBoundingClientRect().top,
			);

		const height = await text.evaluate(el => el.getBoundingClientRect().height);
		await more.click();
		await expect(less).toBeVisible();
		await page.waitForFunction(
			() =>
				!('activeViewTransition' in document && document.activeViewTransition),
		);
		await text.evaluate(
			(el, offset) => {
				el.scrollIntoView({ block: 'start' });
				el.closest('main')!.parentElement!.scrollBy(0, offset);
			},
			hideText ? height + 4 : height / 2,
		);
		await expect(less).toBeInViewport();
		const before = await titleOffset();
		expect(before).toBeLessThan(0);
		const header = page.getByRole('banner');
		const initialHeader = hideText ? await header.screenshot() : null;
		if (hideText) {
			await page.addStyleTag({
				content: '::view-transition-group(*) { animation-duration: 2s; }',
			});
		}
		await less.click();
		await expect(more).toBeVisible();
		if (initialHeader) {
			await page.waitForFunction(() =>
				document
					.getAnimations()
					.some(
						animation =>
							animation instanceof CSSAnimation &&
							animation.animationName.includes('view-transition'),
					),
			);
			// The transition must already have captured the final scroll position.
			expect(Math.abs((await titleOffset()) - 16)).toBeLessThan(1);
			expect((await header.screenshot()).equals(initialHeader)).toBe(true);
		}
		const expected = hideText ? 16 : before;
		await expect
			.poll(async () => Math.abs((await titleOffset()) - expected))
			.toBeLessThan(1);
	});
}

for (const colorScheme of ['light', 'dark'] as const) {
	const dark = colorScheme === 'dark';
	test(`video description, views and time share the video accent in ${colorScheme} mode`, async ({
		page,
	}) => {
		await page.emulateMedia({ colorScheme });
		await page.addInitScript(() =>
			localStorage.setItem('ambientMode', 'false'),
		);
		await mockApi(page);
		await page.route('**/api/videos/17', route =>
			route.fulfill({
				json: {
					...video,
					accentColor: '#1b47ef',
					description: 'First line\nSecond line\nThird line',
				},
			}),
		);
		await page.goto('/videos/17');
		const section = page.getByRole('region', { name: 'Video description' });
		const description = section.getByText('First line');
		const more = section.getByRole('button', { name: 'Show more' });
		await expect(more).toBeVisible();
		const background = dark ? 'rgb(33, 33, 33)' : 'rgb(234, 234, 234)';
		await expect(section).toHaveCSS('background-color', background);
		const tint = dark ? /^oklch\(0\.23 0\.05 26/ : /^oklch\(0\.92 0\.05 26/;
		const text = dark ? /^oklch\(0\.92 0\.035 26/ : /^oklch\(0\.24 0\.035 26/;
		const meta = dark ? /^oklch\(0\.75 0\.11 26/ : /^oklch\(0\.43 0\.11 26/;
		await description.hover();
		await expect(section).toHaveCSS('cursor', 'pointer');
		await expect(section).toHaveCSS('background-color', tint);
		await expect(description).toHaveCSS('color', text);
		await expect(section.getByText('10 views')).toHaveCSS('color', meta);
		await expect(section.locator('time')).toHaveCSS('color', meta);
		await page.mouse.move(0, 0);
		await expect(section).toHaveCSS('background-color', background);
		await more.press('Shift+Tab');
		await page.keyboard.press('Tab');
		await expect(more).toBeFocused();
		await expect(section).toHaveCSS('background-color', tint);
		await expect(more).toHaveCSS('color', text);

		// Click the views row, outside the visible Show more button.
		await section.click({ position: { x: 16, y: 14 } });
		const less = section.getByRole('button', { name: 'Show less' });
		await expect(less).toBeVisible();
		await expect(section).toHaveCSS('background-color', background);
		await expect(section).not.toHaveCSS('cursor', 'pointer');
		await description.click();
		await expect(less).toBeVisible();
		await less.click();
		await expect(more).toBeVisible();
		await section.click({ position: { x: 4, y: 4 } });
		await expect(less).toBeVisible();
		await less.click();
		await page.mouse.move(0, 0);
		await expect(more).toBeVisible();
		await expect(section).toHaveCSS('background-color', background);
		await expect(description).toHaveCSS(
			'color',
			dark ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)',
		);
		await more.press('Enter');
		await expect(less).toHaveAttribute('aria-expanded', 'true');
		await expect(section).not.toHaveCSS('cursor', 'pointer');
	});

	test(`neutral previews have a visible tint on hover and focus in ${colorScheme} mode`, async ({
		page,
	}) => {
		await page.emulateMedia({ colorScheme });
		await mockApi(page);
		const accentColor = dark ? '#000000' : '#ffffff';
		await page.route('**/channels/2/videos?*', route =>
			route.fulfill({ json: list([{ ...video, accentColor }]) }),
		);
		await page.goto('/channels/2');
		const card = page.getByRole('listitem').filter({ hasText: video.title });
		const tint = card.locator(':scope > span[aria-hidden="true"]');
		await expect(tint).toHaveCSS(
			'background-color',
			dark ? /^oklch\(0\.31/ : /^oklch\(0\.87/,
		);
		await card.hover();
		await expect(tint).toHaveCSS('opacity', '1');
		await page.mouse.move(0, 0);
		await expect(tint).toHaveCSS('opacity', '0');
		await card.getByRole('link', { name: video.title }).focus();
		await expect(tint).toHaveCSS('opacity', '1');
	});

	test(`blue accent tints the recommendation, title and metadata in ${colorScheme} mode`, async ({
		page,
	}) => {
		await page.emulateMedia({ colorScheme });
		await mockApi(page);
		await mockSecondRecommendation(page, { accentColor: '#1b47ef' });
		await page.goto('/');
		const card = page.getByRole('listitem').filter({ hasText: video.title });
		await expect(
			card.getByRole('link', { name: 'Open channel Studio' }),
		).toHaveAttribute('href', '/channels/2');
		const channelLink = card.getByRole('link', {
			name: channel.name,
			exact: true,
		});
		await expect(channelLink).toHaveAttribute('href', '/channels/2');
		await card.hover();
		await expect(card.locator(':scope > span[aria-hidden="true"]')).toHaveCSS(
			'background-color',
			dark ? /^oklch\(0\.23 0\.05 26/ : /^oklch\(0\.92 0\.05 26/,
		);
		await expect(card.getByRole('link', { name: video.title })).toHaveCSS(
			'color',
			dark ? /^oklch\(0\.92 0\.035 26/ : /^oklch\(0\.24 0\.035 26/,
		);
		const meta = dark ? /^oklch\(0\.75 0\.11 26/ : /^oklch\(0\.43 0\.11 26/;
		await expect(channelLink).toHaveCSS('color', meta);
		await expect(card.getByText('10 views')).toHaveCSS('color', meta);
	});
}

async function openAmbientVideo(
	page: Page,
	reducedMotion: 'reduce' | 'no-preference' = 'no-preference',
	viewer: number | null = null,
) {
	await page.emulateMedia({
		colorScheme: 'dark',
		reducedMotion,
	});
	await mockApi(page, viewer);
	await page.route('**/api/videos/17', route =>
		route.fulfill({ json: { ...video, previewUrl: '/poster.svg' } }),
	);
	await page.route('**/poster.svg', route =>
		route.fulfill({
			contentType: 'image/svg+xml',
			body: `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360">
			<linearGradient id="colors" x2="95%" y2="50%">
				<stop stop-color="#f8a240"/><stop offset="0.5" stop-color="#2ababa"/>
				<stop offset="1" stop-color="#3037fe"/>
			</linearGradient>
			<rect width="100%" height="100%" fill="url(#colors)"/>
		</svg>`,
		}),
	);
	await serveClip(page);
	await page.goto('/videos/17');
	return {
		toggle: page.getByRole('button', { name: 'Ambient mode' }),
		glow: page.locator('canvas'),
		player: page.locator('video'),
	};
}

test('playback controls restore the volume and speed across reloads', async ({
	page,
}) => {
	await page.addInitScript(() => {
		localStorage.setItem(
			'plyr',
			JSON.stringify({ volume: 0.4, speed: 1.5, muted: false }),
		);
	});
	const { player } = await openAmbientVideo(page);
	const speed = page.getByRole('combobox', { name: 'Playback speed' });
	await expect(player).toHaveJSProperty('volume', 0.4);
	await expect(player).toHaveJSProperty('playbackRate', 1.5);
	await speed.selectOption('0.75');
	await page.getByRole('button', { name: 'Mute', exact: true }).click();
	await expect(player).toHaveJSProperty('muted', true);
	await expect(player).toHaveJSProperty('playbackRate', 0.75);
	// The media element dispatches volumechange asynchronously.
	await expect
		.poll(() =>
			page.evaluate(() =>
				JSON.parse(localStorage.getItem('viewtube:playback') ?? 'null'),
			),
		)
		.toMatchObject({ muted: true, speed: 0.75, volume: 0.4 });
	await page.reload();
	await expect(player).toHaveJSProperty('muted', true);
	await expect(speed).toHaveValue('0.75');
	await expect(player).toHaveJSProperty('volume', 0.4);
});

test('keyboard shortcuts control playback and seeking within the player', async ({
	page,
}) => {
	const { player } = await openAmbientVideo(page);
	const controls = page.getByRole('group', { name: 'Playback controls' });
	const play = controls.getByRole('button', { name: 'Play', exact: true });
	await play.press('k');
	await expect(player).toHaveJSProperty('paused', false);
	await controls.getByRole('button', { name: 'Pause' }).press('k');
	await expect(player).toHaveJSProperty('paused', true);
	await play.press('5');
	await expect
		.poll(() =>
			player.evaluate((el: HTMLVideoElement) => el.currentTime / el.duration),
		)
		.toBeCloseTo(0.5);
});

test('an expired video URL recovers and playing the clip records one view', async ({
	page,
}) => {
	await mockApi(page, 6);
	let requests = 0;
	let views = 0;
	await page.route('**/api/videos/17', route =>
		route.fulfill({
			json: {
				...video,
				videoUrl: ++requests === 1 ? '/expired.webm' : '/test.webm',
			},
		}),
	);
	await page.route('**/expired.webm', route => route.fulfill({ status: 403 }));
	await serveClip(page);
	await page.route('**/channels/6/videos/17/history', route => {
		views++;
		return route.fulfill({ status: 204 });
	});
	await page.goto('/videos/17');
	const player = page.locator('video');
	await expect(player).toHaveAttribute('src', '/test.webm');
	expect(views).toBe(0);
	await page.getByRole('button', { name: 'Play', exact: true }).first().click();
	await expect.poll(() => views).toBe(1);
	await expect(player).toHaveJSProperty('ended', true);
	expect(requests).toBe(2);
	expect(views).toBe(1);
	expect(await page.pageErrors()).toEqual([]);
});

test('ambient mode follows the video and remembers the toggle', async ({
	page,
}) => {
	const { toggle, glow, player } = await openAmbientVideo(page);
	const search = page.getByRole('searchbox');
	const searchButton = page.getByRole('button', {
		name: 'Search',
		exact: true,
	});
	await expect(toggle).toHaveAttribute('aria-pressed', 'true');
	await expect(search).toHaveCSS('background-color', 'rgba(0, 0, 0, 0.25)');
	await expect(searchButton).toHaveCSS(
		'background-color',
		'rgba(255, 255, 255, 0.1)',
	);
	await expect(page.getByRole('main').locator('canvas')).toHaveCount(0);
	await expect(page.getByRole('banner')).toHaveCSS(
		'background-color',
		/^rgba\(/,
	);
	const color = (x = 32, y = 18) =>
		glow.evaluate(
			(canvas: HTMLCanvasElement, { x, y }) => {
				const [red, , blue] = canvas
					.getContext('2d')!
					.getImageData(x, y, 1, 1).data;
				return red - blue;
			},
			{ x, y },
		);
	// Opposite corners of the diagonal gradient should cast different colors.
	await expect.poll(() => color(1, 1)).toBeGreaterThan(100);
	await expect.poll(() => color(62, 34)).toBeLessThan(-100);
	// Sample both halves of the short clip before the color changes again.
	await player.evaluate((el: HTMLVideoElement) => {
		el.playbackRate = 0.5;
		return el.play();
	});
	await expect.poll(color, { intervals: [50] }).toBeGreaterThan(150);
	await expect.poll(color, { intervals: [50] }).toBeLessThan(-80);
	await player.evaluate((el: HTMLVideoElement) => el.pause());
	await player.evaluate((el: HTMLVideoElement) => {
		el.currentTime = 0.5;
	});
	await expect.poll(color).toBeGreaterThan(150);
	await toggle.click();
	await expect(glow).toHaveCount(0);
	await expect(search).toHaveCSS('background-color', 'rgb(0, 0, 0)');
	await expect(searchButton).toHaveCSS('background-color', 'rgb(33, 33, 33)');
	await page.reload();
	await expect(toggle).toHaveAttribute('aria-pressed', 'false');
	await toggle.click();
	await expect(glow).toBeVisible();
	await page.getByText('Dark mode').click();
	await expect(glow).toHaveCount(0);
	await expect(toggle).toHaveCount(0);
	await page.getByText('Dark mode').click();
	await expect(glow).toBeVisible();
	await page.getByRole('link', { name: 'Home' }).click();
	await expect(glow).toHaveCount(0);
	await expect(page.getByRole('banner')).toHaveCSS(
		'background-color',
		'rgb(0, 0, 0)',
	);
	expect(await page.pageErrors()).toEqual([]);
});

for (const [viewer, action] of [
	[null, 'Sign in'],
	[0, 'Create channel'],
	[6, 'Upload video'],
] as const) {
	test(`ambient header adapts to ${action} and resets when disabled`, async ({
		page,
	}) => {
		const { toggle } = await openAmbientVideo(page, 'no-preference', viewer);
		const header = page.getByRole('banner');
		const actionLink = header.getByRole('link', { name: action });
		const logo = header.getByRole('link', { name: 'ViewTube' });
		const signOut = header.getByRole('button', { name: 'Sign out' });
		const avatar = header
			.getByRole('link', { name: 'Your channel' })
			.locator('img');
		await expect(actionLink).toHaveCSS(
			'background-color',
			'rgba(255, 255, 255, 0.1)',
		);
		await expect(logo).toHaveCSS('color', 'rgb(255, 255, 255)');
		await expect(logo).toHaveCSS('font-weight', '600');
		if (viewer !== null) {
			await expect(signOut).toHaveCSS(
				'background-color',
				'rgba(255, 5, 5, 0.2)',
			);
			await expect(signOut).toHaveCSS('color', 'rgb(255, 186, 186)');
		}
		if (viewer) {
			await expect(avatar).toHaveCSS('outline-style', 'solid');
			await expect(avatar).toHaveCSS('outline-width', '1px');
		}
		for (const control of [
			actionLink,
			header.getByRole('button', { name: 'Toggle sidebar' }),
		]) {
			await control.hover();
			await expect(control).toHaveCSS(
				'background-color',
				'rgba(255, 255, 255, 0.18)',
			);
		}
		await toggle.click();
		await expect(actionLink).toHaveCSS('background-color', 'rgb(33, 33, 33)');
		await expect(logo).toHaveCSS('color', 'rgb(170, 170, 170)');
		await expect(logo).toHaveCSS('font-weight', '400');
		if (viewer !== null)
			await expect(signOut).toHaveCSS('background-color', 'rgb(255, 5, 5)');
		if (viewer) await expect(avatar).toHaveCSS('outline-style', 'none');
	});
}

test('video actions and description follow the ambient mode toggle', async ({
	page,
}) => {
	const { toggle } = await openAmbientVideo(page, 'no-preference', 6);
	const description = page.getByRole('region', { name: 'Video description' });
	const actions = ['Like, 12,300 likes', 'Dislike', 'Save', 'Subscribe'].map(
		name => page.getByRole('button', { name, exact: true }),
	);
	for (const element of [description, ...actions]) {
		await expect(element).toHaveCSS(
			'background-color',
			'rgba(255, 255, 255, 0.1)',
		);
	}
	for (const button of actions) {
		await button.hover();
		await expect(button).toHaveCSS(
			'background-color',
			'rgba(255, 255, 255, 0.18)',
		);
	}
	await toggle.click();
	for (const element of [description, ...actions]) {
		await expect(element).toHaveCSS('background-color', 'rgb(33, 33, 33)');
	}
});

test('comment fields and the Reply button follow the ambient mode toggle', async ({
	page,
}) => {
	const { toggle } = await openAmbientVideo(page, 'no-preference', 6);
	const replyButton = page
		.getByRole('button', { name: 'Reply', exact: true })
		.first();
	await expect(replyButton).toHaveCSS(
		'background-color',
		'rgba(255, 255, 255, 0.1)',
	);
	await replyButton.hover();
	await expect(replyButton).toHaveCSS(
		'background-color',
		'rgba(255, 255, 255, 0.18)',
	);
	await replyButton.click();
	const comment = page.getByRole('textbox', { name: 'Add comment' });
	const reply = page.getByRole('textbox', { name: 'Add reply' });
	await expect(reply).toBeFocused();
	for (const field of [comment, reply]) {
		await expect(field).toHaveCSS('background-color', 'rgba(0, 0, 0, 0.25)');
	}
	await toggle.click();
	for (const field of [comment, reply]) {
		await expect(field).toHaveCSS('background-color', 'rgb(0, 0, 0)');
	}
	await page.getByRole('button', { name: 'Cancel' }).click();
	await expect(replyButton).toHaveCSS('background-color', 'rgb(33, 33, 33)');
});

test('sidebar hover lets the ambient glow through in both sidebar sizes', async ({
	page,
}) => {
	const { toggle } = await openAmbientVideo(page);
	const home = page.getByRole('link', { name: 'Home', exact: true });
	await expect(toggle).toHaveAttribute('aria-pressed', 'true');
	await home.hover();
	await expect(home).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.12)');
	await page.getByRole('button', { name: 'Toggle sidebar' }).click();
	await home.hover();
	await expect(home).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.12)');
	await toggle.click();
	await home.hover();
	await expect(home).toHaveCSS('background-color', 'rgb(48, 48, 48)');
});

test('ambient layer stays aligned while scrolling and resizing the player', async ({
	page,
}) => {
	const { glow, player } = await openAmbientVideo(page);
	await expect(glow).toBeVisible();
	const offset = () =>
		glow.evaluate(canvas => {
			const a = canvas.getBoundingClientRect();
			const b = document.querySelector('video')!.getBoundingClientRect();
			return Math.round(
				Math.hypot(
					a.x + a.width / 2 - b.x - b.width / 2,
					a.y + a.height / 2 - b.y - b.height / 2,
				),
			);
		});
	await expect.poll(offset).toBe(0);
	await page.getByRole('button', { name: 'Toggle sidebar' }).click();
	await expect
		.poll(() => player.evaluate(el => el.getBoundingClientRect().left))
		.toBeLessThan(150);
	await expect.poll(offset).toBe(0);
	const scrollTo = (top: number) =>
		page
			.getByRole('main')
			.evaluate((el, top) => el.parentElement!.scrollTo(0, top), top);
	await scrollTo(140);
	await expect
		.poll(() => player.evaluate(el => el.getBoundingClientRect().top))
		.toBeLessThan(0);
	await expect.poll(offset).toBe(0);
	await page.setViewportSize({ width: 1024, height: 330 });
	await scrollTo(1000);
	await expect(glow).toBeHidden();
	await scrollTo(0);
	await page.setViewportSize({ width: 375, height: 720 });
	await expect(glow).toBeVisible();
	await expect.poll(offset).toBe(0);
	await page.getByRole('button', { name: /fullscreen/i }).click();
	await expect(glow).toHaveCount(0);
	await page.evaluate(() => document.exitFullscreen());
	await expect(glow).toBeVisible();
});

test('mobile viewers with reduced motion can opt into ambient mode', async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 640 });
	const { toggle, glow } = await openAmbientVideo(page, 'reduce');
	await expect(toggle).toHaveAttribute('aria-pressed', 'false');
	await expect(glow).toHaveCount(0);
	await toggle.click();
	await expect(glow).toBeVisible();
	await expect(
		page.getByRole('button', { name: /fullscreen/i }),
	).toBeInViewport();
	await expect(page.getByRole('slider', { name: 'Volume' })).toBeVisible();
});

test('unavailable video exits loading state', async ({ page }) => {
	await mockApi(page);
	await page.goto('/videos/404');
	await expect(
		page.getByText('Video unavailable.', { exact: false }),
	).toBeVisible();
});
test('regular comment and two open reply forms keep separate parents and refresh', async ({
	page,
}) => {
	const { threads, posted, commentPages } = await mockApi(page, 6);
	await page.goto('/videos/17');
	await expect(page.getByText('Thread 70')).toBeVisible();
	expect(threads).toEqual([]);
	for (const id of [45, 70]) {
		await page
			.locator('li')
			.filter({ hasText: 'Thread ' + id })
			.getByRole('button', { name: 'Reply', exact: true })
			.click();
	}
	await page.getByPlaceholder('Add reply...').last().fill('Second draft');
	await page.getByPlaceholder('Add comment...').fill('Main comment');
	await page.getByRole('button', { name: 'Comment', exact: true }).click();
	await expect(page.getByText('Main comment', { exact: true })).toBeVisible();
	await page.getByPlaceholder('Add reply...').first().fill('Reply to first');
	await page.getByPlaceholder('Add reply...').first().press('Enter');
	await expect(page.getByText('Reply to first', { exact: true })).toBeVisible();
	await expect(page.getByPlaceholder('Add reply...')).toHaveValue(
		'Second draft',
	);
	await expect(page.getByRole('button', { name: '2 replies' })).toHaveAttribute(
		'aria-expanded',
		'true',
	);
	expect(commentPages).toHaveLength(2);
	expect(posted.map(row => row.parentCommentId)).toEqual([null, 45]);
	expect([...new Set(threads)]).toEqual(['/comments/45/replies']);
});
test('first reply opens its thread and failed submissions preserve the draft', async ({
	page,
}) => {
	const { posted, commentPages, threads } = await mockApi(page, 6);
	await page.route(
		'**/api/comments',
		route => route.fulfill({ status: 400, json: { error: 'Cannot post' } }),
		{ times: 1 },
	);
	await page.goto('/videos/17');
	const thread = page.locator('li').filter({ hasText: 'Thread 70' });
	await thread.getByRole('button', { name: 'Reply', exact: true }).click();
	const input = thread.getByPlaceholder('Add reply...');
	await expect(input).toBeFocused();
	await expect(input).toHaveAttribute('maxlength', '5000');
	await input.fill('   ');
	await expect(
		thread.getByRole('button', { name: 'Reply', exact: true }),
	).toBeDisabled();
	await input.fill('  First reply  ');
	await input.press('Enter');
	await expect(page.getByText('Cannot post')).toBeVisible();
	await expect(input).toHaveValue('  First reply  ');
	await input.press('Enter');
	await expect(thread.getByText('First reply', { exact: true })).toBeVisible();
	await expect(thread.getByRole('button', { name: '1 reply' })).toHaveAttribute(
		'aria-expanded',
		'true',
	);
	await expect(input).toHaveCount(0);
	expect(posted).toEqual([
		{ videoId: 17, channelId: 6, parentCommentId: 70, text: 'First reply' },
	]);
	expect(commentPages).toHaveLength(1);
	expect(threads).toEqual(['/comments/70/replies']);
});

test('posting while replies are loading replaces the stale request and locks the form', async ({
	page,
}) => {
	const { posted } = await mockApi(page, 6);
	let releasePost!: () => void;
	const pending = new Promise<void>(resolve => {
		releasePost = resolve;
	});
	await page.route('**/api/comments', async route => {
		await pending;
		await route.fallback();
	});
	let releaseOldRequest!: () => void;
	const stale = new Promise<void>(resolve => {
		releaseOldRequest = resolve;
	});
	let loading = false;
	await page.route(
		'**/api/comments/45/replies?*',
		async route => {
			loading = true;
			await stale;
			await route.fulfill({ json: list([]) });
		},
		{ times: 1 },
	);
	await page.goto('/videos/17');
	const thread = page.locator('li').filter({ hasText: 'Thread 45' });
	await thread.getByRole('button', { name: '1 reply' }).click();
	await expect.poll(() => loading).toBe(true);
	await thread.getByRole('button', { name: 'Reply', exact: true }).click();
	const input = thread.getByPlaceholder('Add reply...');
	await input.fill('New reply');
	await input.press('Enter');
	await expect(input).toBeDisabled();
	await expect(thread.getByRole('button', { name: 'Cancel' })).toBeDisabled();
	releasePost();
	try {
		await expect(thread.getByText('New reply', { exact: true })).toBeVisible();
	} finally {
		releaseOldRequest();
	}
	expect(posted).toHaveLength(1);
});

test('retrying a failed comments request can reveal an empty list', async ({
	page,
}) => {
	await mockApi(page, 6);
	let attempts = 0;
	await page.route('**/api/comments/17?*', route => {
		attempts++;
		return attempts === 1
			? route.fulfill({ status: 400, json: { error: 'Try later' } })
			: route.fulfill({ json: list([]) });
	});
	await page.goto('/videos/17');
	const comments = page.getByRole('region', { name: 'Comments' });
	const error = comments.getByRole('alert');
	await expect(error).toContainText('Could not load comments');
	await expect(comments.getByText('No comments yet.')).toHaveCount(0);
	await error.getByRole('button', { name: 'Retry' }).click();
	await expect(comments.getByText('No comments yet.')).toBeVisible();
	await expect(comments.getByRole('list')).toHaveCount(0);
	await expect(comments.getByPlaceholder('Add comment...')).toBeVisible();
	await expect(error).toHaveCount(0);
	expect(attempts).toBe(2);
});

test('channel feed retries from its error message', async ({ page }) => {
	await mockApi(page);
	await page.route(
		'**/api/channels/2/videos?*',
		route => route.fulfill({ status: 400, json: { error: 'Try later' } }),
		{ times: 1 },
	);
	await page.goto('/channels/2');
	const error = page
		.getByRole('alert')
		.filter({ hasText: 'Could not load videos' });
	await error.getByRole('button', { name: 'Retry' }).click();
	await expect(page.getByText(video.title)).toBeVisible();
	await expect(error).toHaveCount(0);
});

test('a missing channel has no retry action', async ({ page }) => {
	await mockApi(page);
	await page.goto('/channels/404');
	const error = page
		.getByRole('alert')
		.filter({ hasText: 'Channel unavailable.' });
	await expect(error).toBeVisible();
	await expect(error.getByRole('button')).toHaveCount(0);
});

test('disabled comments load no threads or forms', async ({ page }) => {
	const { commentPages, threads } = await mockApi(page, 6);
	await page.route('**/api/videos/17', route =>
		route.fulfill({ json: { ...video, allowComments: false } }),
	);
	await page.goto('/videos/17');
	await expect(page.getByText('Comments disabled')).toBeVisible();
	await expect(page.getByPlaceholder('Add comment...')).toHaveCount(0);
	expect(commentPages).toEqual([]);
	expect(threads).toEqual([]);
});

test('replies load by page on demand and retry without removing the first page', async ({
	page,
}) => {
	await mockApi(page);
	const pages: string[] = [];
	await page.route('**/api/comments/45/replies?*', route => {
		const params = new URL(route.request().url()).searchParams;
		const currentPage = Number(params.get('page'));
		pages.push(params.toString());
		if (pages.length === 2)
			return route.fulfill({ status: 400, json: { error: 'Try later' } });
		const items = Array.from(
			{ length: currentPage === 1 ? 10 : 1 },
			(_, i) => ({
				id: 100 * currentPage + i,
				videoId: 17,
				channel,
				parentCommentId: 45,
				text: 'Response ' + (100 * currentPage + i),
				createdAt: video.createdAt,
			}),
		);
		return route.fulfill({
			json: { items, currentPage, totalPages: 2, totalItems: 11 },
		});
	});
	await page.goto('/videos/17');
	await page.getByRole('button', { name: '1 reply' }).click();
	const more = page.getByRole('button', { name: 'Show more replies' });
	await more.click();
	const error = page.getByRole('alert').filter({ hasText: 'Try later' });
	await expect(error).toBeVisible();
	await expect(page.getByText('Response 100')).toBeVisible();
	await error.getByRole('button', { name: 'Retry' }).click();
	await expect(page.getByText('Response 200')).toBeVisible();
	await expect(more).toHaveCount(0);
	expect(pages).toEqual([
		'page=1&limit=10',
		'page=2&limit=10',
		'page=2&limit=10',
	]);
});

test('a failed next page keeps the existing thread and its draft mounted', async ({
	page,
}) => {
	await mockApi(page, 6);
	let fail = true;
	await page.route('**/api/comments/17?*', route => {
		const currentPage = Number(
			new URL(route.request().url()).searchParams.get('page'),
		);
		if (currentPage === 2 && fail) {
			fail = false;
			return route.fulfill({
				status: 400,
				json: { error: 'Page unavailable' },
			});
		}
		const items = Array.from(
			{ length: currentPage === 1 ? 30 : 1 },
			(_, i) => ({
				id: currentPage * 100 + i,
				videoId: 17,
				channel,
				parentCommentId: null,
				text: 'Comment ' + (currentPage * 100 + i),
				repliesCount: 0,
				createdAt: video.createdAt,
			}),
		);
		return route.fulfill({
			json: { items, currentPage, totalPages: 2, totalItems: 31 },
		});
	});
	await page.goto('/videos/17');
	await page
		.getByRole('button', { name: 'Reply', exact: true })
		.first()
		.click();
	const input = page.getByPlaceholder('Add reply...');
	await input.fill('Unsaved draft');
	await page.getByText('Comment 129').scrollIntoViewIfNeeded();
	const error = page.getByRole('alert').filter({ hasText: 'Page unavailable' });
	await expect(error).toBeVisible();
	await expect(input).toHaveValue('Unsaved draft');
	await error.getByRole('button', { name: 'Retry' }).click();
	await expect(page.getByText('Comment 200')).toBeVisible();
	await expect(input).toHaveValue('Unsaved draft');
});
test('private page sends guests to sign in', async ({ page }) => {
	await mockApi(page);
	await page.goto('/upload-video');
	await expect(page).toHaveURL(/\/auth\/sign-in$/);
});

test('like refreshes both the active controls and the cached liked feed', async ({
	page,
}) => {
	await mockApi(page, 6);
	await page.goto('/videos/17');
	await expect(page.getByRole('button', { name: /^Like,/ })).toBeVisible();
	await page.getByRole('link', { name: 'Liked videos' }).click();
	await expect(page.getByText('No videos found')).toBeVisible();
	await page.goBack();
	const like = page.getByRole('button', { name: /^Like,/ });
	await like.click();
	await expect(like).toHaveAttribute('aria-pressed', 'true');
	await expect(like).toHaveAccessibleName('Like, 12,301 likes');
	await page.getByRole('link', { name: 'Liked videos' }).click();
	await expect(page).toHaveURL(/\/liked-videos$/);
	await expect(
		page.getByRole('heading', { name: video.title, level: 3 }),
	).toBeVisible();
});

test('switching from like to dislike refreshes cached My videos', async ({
	page,
}) => {
	await mockApi(page, 6);
	let likesCount = 0;
	await page.route('**/channels/6/my-videos?*', route =>
		route.fulfill({
			json: list([
				{ ...video, visibility: 'public', commentsCount: 0, likesCount },
			]),
		}),
	);
	await page.route('**/channels/6/videos/17/like', route => {
		likesCount = 1;
		return route.fulfill({ status: 204 });
	});
	await page.route('**/channels/6/videos/17/dislike', route => {
		likesCount = 0;
		return route.fulfill({ status: 204 });
	});
	await page.goto('/my-videos');
	await expect(page.getByTitle('0 likes')).toBeVisible();
	for (const [reaction, count] of [
		[/^Like,/, 1],
		[/^Dislike$/, 0],
	] as const) {
		await page.getByRole('link', { name: video.title }).click();
		const button = page.getByRole('button', { name: reaction });
		await button.click();
		await expect(button).toBeEnabled();
		await page.getByRole('link', { name: 'My videos' }).click();
		await expect(page.getByTitle(count + ' likes')).toHaveText(String(count));
	}
});

test('first page stays mounted during pagination', async ({ page }) => {
	await mockApi(page, 6);
	let release!: () => void;
	const wait = new Promise<void>(resolve => {
		release = resolve;
	});
	await page.route('**/channels/6/liked?*', async route => {
		const index = Number(
			new URL(route.request().url()).searchParams.get('page'),
		);
		if (index === 2) await wait;
		return route.fulfill({
			json: {
				items: [{ ...video, title: 'Page ' + index, id: index }],
				currentPage: index,
				totalItems: 2,
				totalPages: 2,
			},
		});
	});
	const more = page.waitForRequest(request =>
		request.url().includes('liked?page=2'),
	);
	await page.goto('/liked-videos');
	await more;
	await expect(page.getByRole('heading', { name: 'Page 1' })).toBeVisible();
	release();
	await expect(page.getByRole('heading', { name: 'Page 2' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Page 1' })).toBeVisible();
});

test('failed visibility change rolls back the optimistic update', async ({
	page,
}) => {
	await mockApi(page, 6);
	await page.route('**/channels/6/my-videos?*', route =>
		route.fulfill({
			json: list([{ ...video, visibility: 'public', commentsCount: 2 }]),
		}),
	);
	let release!: () => void;
	const wait = new Promise<void>(resolve => {
		release = resolve;
	});
	await page.route('**/channels/6/videos/17/visibility', async route => {
		await wait;
		return route.fulfill({ status: 500, json: { error: 'Unavailable' } });
	});
	await page.goto('/my-videos');
	const actions = page.getByRole('button', {
		name: 'Actions for ' + video.title,
	});
	const status = page
		.locator('main')
		.getByText('Public', { exact: true })
		.filter({ visible: true });
	await expect(status).toBeVisible();
	await actions.click();
	await page.getByRole('menuitem', { name: 'Make private' }).click();
	await expect(page.getByRole('menu')).toBeHidden();
	await expect(page.getByText('Private', { exact: true })).toBeVisible();
	await actions.click();
	await expect(
		page.getByRole('menuitem', { name: 'Make public' }),
	).toBeDisabled();
	await page.keyboard.press('Escape');
	release();
	await expect(status).toBeVisible();
	await expect(page.getByText('Failed to change visibility')).toBeVisible();
});

test('my video actions open above the last row and keep deletion behind confirmation', async ({
	page,
}) => {
	await mockApi(page, 6);
	await page.setViewportSize({ width: 1280, height: 600 });
	await page.route('**/channels/6/my-videos?*', route =>
		route.fulfill({
			json: list(
				Array.from({ length: 5 }, (_, i) => ({
					...video,
					id: video.id + i,
					title: 'Clip ' + i,
					visibility: 'private',
					commentsCount: 1234,
				})),
			),
		}),
	);
	await page.goto('/my-videos');
	const menu = page.getByRole('menu');
	const first = page.getByRole('button', { name: 'Actions for Clip 0' });
	await first.click();
	const topButton = (await first.boundingBox())!;
	expect((await menu.boundingBox())!.y).toBeCloseTo(
		topButton.y + topButton.height + 4,
		0,
	);
	await page.getByRole('heading', { name: 'My videos' }).click();
	await expect(menu).toBeHidden();
	const actions = page.getByRole('button', { name: 'Actions for Clip 4' });
	await actions.scrollIntoViewIfNeeded();
	await actions.click();
	const edit = menu.getByRole('menuitem', { name: 'Edit' });
	await expect(edit).toBeFocused();
	await expect(edit).toHaveAttribute('href', '/edit-video/21');
	await expect(menu.getByRole('menuitem', { name: 'Stats' })).toHaveAttribute(
		'href',
		'/videos/21/statistics',
	);
	await expect(
		menu.getByRole('menuitem', { name: 'Make public' }),
	).toBeEnabled();
	const box = (await menu.boundingBox())!;
	const button = (await actions.boundingBox())!;
	expect(box.x + box.width).toBeCloseTo(button.x + button.width, 0);
	expect(box.y + box.height).toBeCloseTo(button.y - 4, 0);
	await page.keyboard.press('Escape');
	await expect(menu).toBeHidden();
	await expect(actions).toBeFocused();
	await actions.press('Enter');
	await expect(edit).toBeFocused();
	await page.keyboard.press('ArrowUp');
	await expect(menu.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(menu).toBeHidden();
	const dialog = page.getByRole('dialog', { name: 'Delete video' });
	await dialog.getByRole('button', { name: 'Cancel' }).click();
	await expect(actions).toBeFocused();
	await expect(page).toHaveURL('/my-videos');
});

test('my video metadata fits narrow desktops and mobile keeps its controls', async ({
	page,
}) => {
	await mockApi(page, 6);
	await page.route('**/channels/6/my-videos?*', route =>
		route.fulfill({
			json: list([
				{
					...video,
					title: 'a'.repeat(160),
					description: 'b'.repeat(600),
					visibility: 'public',
					views: 999900000,
					commentsCount: 123400,
				},
			]),
		}),
	);
	await page.goto('/my-videos');
	const card = page.getByRole('main').getByRole('listitem');
	const actions = card.getByRole('button', { name: /Actions for/ });
	for (const width of [1440, 1100, 1024, 761]) {
		await page.setViewportSize({ width, height: 800 });
		await expect(actions).toBeInViewport();
		expect(await card.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(
			true,
		);
		await expect(card.getByTitle('12300 likes')).toHaveText('12.3K');
		const [date, views, likes, comments] = await card
			.locator(
				'time, [aria-label="Views"], [aria-label="Likes"], [aria-label="Comments"]',
			)
			.evaluateAll(elements =>
				elements.map(el => el.getBoundingClientRect().toJSON()),
			);
		expect(date.bottom).toBeLessThan(views.top);
		expect(likes.top).toBe(views.top);
		expect(comments.top).toBe(views.top);
	}
	await page.setViewportSize({ width: 390, height: 800 });
	await expect(actions).toBeHidden();
	await expect(card.getByRole('checkbox', { name: 'Public' })).toBeChecked();
	await expect(card.getByRole('link', { name: 'Edit' })).toBeVisible();
});

test('upload form sends multipart data and routes to the refreshed catalog', async ({
	page,
}) => {
	await mockApi(page, 6);
	await page.route('**/channels/6/my-videos?*', route =>
		route.fulfill({
			json: list([{ ...video, visibility: 'public', commentsCount: 0 }]),
		}),
	);
	await page.route('**/channels/6/videos/upload', route =>
		route.fulfill({ status: 201, json: { id: 17 } }),
	);
	await page.goto('/upload-video');
	await page.getByPlaceholder('Title', { exact: true }).fill('Test upload');
	await page
		.getByPlaceholder('Description', { exact: true })
		.fill('Test description');
	const inputs = page.locator('input[type=file]');
	await inputs.first().setInputFiles({
		name: 'example.mp4',
		mimeType: 'video/mp4',
		buffer: Buffer.from('video'),
	});
	await inputs.last().setInputFiles({
		name: 'preview.png',
		mimeType: 'image/png',
		buffer: Buffer.from(image.split(',')[1], 'base64'),
	});
	const request = page.waitForRequest('**/channels/6/videos/upload');
	await page.getByRole('button', { name: 'Upload', exact: true }).click();
	expect((await request).headers()['content-type']).toContain(
		'multipart/form-data; boundary=',
	);
	await expect(page).toHaveURL(/\/my-videos$/);
	await expect(page.getByRole('heading', { name: video.title })).toBeVisible();
});

test('switching and removing the active channel follow the server session', async ({
	page,
}) => {
	await mockApi(page, 6);
	let active: number | null = 6;
	let channels = [
		{ ...channel, id: 6, name: 'First', createdAt: video.createdAt },
		{ ...channel, id: 7, name: 'Second', createdAt: video.createdAt },
	];
	await page.route('**/api/auth/check_token', route =>
		route.fulfill({ json: { userId: 1, login: 'alice', channelId: active } }),
	);
	await page.route('**/api/me/channels', route =>
		route.fulfill({ json: channels }),
	);
	await page.route('**/api/channels/select/7', route => {
		active = 7;
		return route.fulfill({ json: { id: 7 } });
	});
	await page.route('**/api/channels/7', route => {
		if (route.request().method() === 'DELETE') {
			channels = channels.filter(c => c.id !== 7);
			active = 6;
			return route.fulfill({ status: 204 });
		}
		return route.fulfill({ json: channels[1] });
	});
	await page.goto('/my-channels');
	await page.getByRole('button', { name: 'Select', exact: true }).click();
	await expect(
		page.getByRole('link', { name: 'You', exact: true }),
	).toHaveAttribute('href', '/channels/7');
	await page
		.locator('li')
		.filter({ hasText: 'Second' })
		.getByRole('button', { name: 'Delete' })
		.click();
	await page
		.getByRole('dialog')
		.getByRole('button', { name: 'Delete' })
		.click();
	await expect(
		page.getByRole('link', { name: 'You', exact: true }),
	).toHaveAttribute('href', '/channels/6');
	await expect(page.getByRole('heading', { name: 'Second' })).toHaveCount(0);
});

test('an authenticated user without a channel can only use account pages', async ({
	page,
}) => {
	await mockApi(page, 0);
	await page.goto('/upload-video');
	await expect(page).toHaveURL(/\/create-channel$/);
	await expect(
		page.getByRole('heading', { name: 'Create channel' }),
	).toBeVisible();
});

test('server hydration and a failed session refresh preserve upload state', async ({
	page,
}) => {
	await mockApi(page, 6);
	let checks = 0;
	await page.route('**/api/auth/check_token', route => {
		checks++;
		return route.fulfill({ status: 503, json: { error: 'Offline' } });
	});
	await page.goto('/upload-video');
	const title = page.getByPlaceholder('Title', { exact: true });
	await title.fill('Draft');
	await page.getByLabel('Upload video', { exact: true }).setInputFiles({
		name: 'draft.webm',
		mimeType: 'video/webm',
		buffer: Buffer.from('video'),
	});
	expect(checks).toBe(0);
	await page.evaluate(() =>
		window.dispatchEvent(new Event('visibilitychange')),
	);
	await expect(
		page.getByText('Unable to refresh your session.', { exact: false }),
	).toBeVisible();
	await expect(title).toHaveValue('Draft');
	await expect(page.getByText('draft.webm')).toBeVisible();
});

test('only an expanded thread is fetched, reopening uses its cache', async ({
	page,
}) => {
	const { threads } = await mockApi(page);
	await page.goto('/videos/17');
	const toggle = page.getByRole('button', { name: '1 reply' }).first();
	await toggle.click();
	await expect.poll(() => threads).toEqual(['/comments/45/replies']);
	await toggle.click();
	await toggle.click();
	await expect(toggle).toHaveAttribute('aria-expanded', 'true');
	expect(threads).toEqual(['/comments/45/replies']);
});

test('statistics load only the final range for each metric', async ({
	page,
}) => {
	await mockApi(page, 6);
	const requests: URLSearchParams[] = [];
	await page.route('**/videos/17/stats?*', route => {
		requests.push(new URL(route.request().url()).searchParams);
		return route.fulfill({ json: [{ timestamp: '2025-01-02', value: 1 }] });
	});
	await page.goto('/videos/17/statistics');
	await expect(page.locator('canvas')).toHaveCount(3);
	expect(requests.map(p => p.get('metricType')).sort()).toEqual([
		'dislike',
		'like',
		'view',
	]);
	expect(requests.every(p => p.get('granularity') === 'day')).toBe(true);
	await page.getByRole('button', { name: '24 hours' }).first().click();
	await expect.poll(() => requests.length).toBe(4);
	expect(requests[3].get('granularity')).toBe('hour');
});

test('mobile feed fits and restores the scroll position after opening a video', async ({
	page,
}) => {
	await page.setViewportSize({ width: 375, height: 720 });
	await mockApi(page, 6);
	await page.route('**/channels/6/liked?*', route =>
		route.fulfill({
			json: list(
				Array.from({ length: 25 }, (_, i) => ({
					...video,
					id: i + 1,
					title: 'Video ' + (i + 1),
				})),
			),
		}),
	);
	await page.goto('/liked-videos');
	const link = page.getByRole('link', { name: 'Video 17', exact: true });
	await expect(link).toBeVisible();
	await link.scrollIntoViewIfNeeded();
	const main = page.getByRole('main');
	const scroll = () => main.evaluate(el => el.parentElement!.scrollTop);
	await expect.poll(scroll).toBeGreaterThan(500);
	expect(
		await main.evaluate(
			el => el.parentElement!.scrollWidth <= el.parentElement!.clientWidth,
		),
	).toBe(true);
	const position = await scroll();
	await link.click();
	await expect(page.getByRole('heading', { name: video.title })).toBeVisible();
	await page.goBack();
	await expect(link).toBeVisible();
	await expect.poll(scroll).toBeCloseTo(position, 0);
});

test('a failed media load renews the URL only once', async ({ page }) => {
	await mockApi(page);
	let calls = 0;
	await page.route('**/api/videos/17', route =>
		route.fulfill({
			json: { ...video, videoUrl: '/failed-' + ++calls + '.webm' },
		}),
	);
	await page.route('**/failed-*.webm', route => route.fulfill({ status: 403 }));
	await page.goto('/videos/17');
	await expect(
		page.getByText('This video could not be played.', { exact: false }),
	).toBeVisible();
	expect(calls).toBe(2);
});

test('registration sends parsed data once and signs in once', async ({
	page,
}) => {
	await mockApi(page);
	const calls: string[] = [];
	const session = { userId: 1, login: 'alice', channelId: 2 };
	await page.route('**/api/auth/sign_*', async route => {
		calls.push(route.request().url().split('/').pop()!);
		expect(route.request().postDataJSON().login).toBe('alice');
		expect(route.request().postDataJSON()).not.toHaveProperty('email');
		if (route.request().url().endsWith('/sign_up'))
			return route.fulfill({ status: 201, json: { message: 'Created' } });
		await page.context().addCookies([
			{
				name: 'authToken',
				value: 'fixture-2',
				url: new URL(page.url()).origin,
				httpOnly: true,
			},
		]);
		await page.route('**/api/auth/check_token', route =>
			route.fulfill({ json: session }),
		);
		return route.fulfill({ json: session });
	});
	await page.route('**/api/channels/2', route =>
		route.fulfill({
			json: {
				...channel,
				name: session.login,
				avatarUrl: null,
				bannerUrl: null,
				description: '',
			},
		}),
	);
	await page.goto('/auth/sign-up');
	const login = page.getByLabel('Login', { exact: true });
	await expect(login).toHaveAttribute('placeholder', 'Choose a login');
	await login.fill('a'.repeat(51));
	await page.getByLabel('Password', { exact: true }).fill('example123');
	await page.getByLabel('Confirm Password').fill('example123');
	const submit = page.getByRole('button', { name: 'Sign Up' });
	await submit.click();
	await expect(
		page.getByText('Login must be at most 50 characters'),
	).toBeVisible();
	expect(calls).toEqual([]);
	await login.fill('   alice ');
	await submit.click();
	await expect(page).toHaveURL('http://127.0.0.1:3317/');
	await expect(
		page.getByRole('link', { name: 'Your channel' }),
	).toHaveAttribute('href', '/channels/2');
	expect(calls).toEqual(['sign_up', 'sign_in']);
});

test('both reaction controls stay locked until the mutation settles', async ({
	page,
}) => {
	await mockApi(page, 6);
	let release!: () => void;
	const wait = new Promise<void>(resolve => {
		release = resolve;
	});
	await page.route('**/videos/17/like', async route => {
		await wait;
		await route.fulfill({ status: 204 });
	});
	await page.goto('/videos/17');
	const like = page.getByRole('button', { name: /^Like,/ });
	const dislike = page.getByRole('button', { name: 'Dislike', exact: true });
	await like.click();
	await expect(like).toBeDisabled();
	await expect(dislike).toBeDisabled();
	release();
	await expect(dislike).toBeEnabled();
});

test('registration failure during automatic login links to sign-in without re-registering', async ({
	page,
}) => {
	await mockApi(page);
	await page.route('**/api/auth/sign_up', route =>
		route.fulfill({ status: 201, json: { message: 'Created' } }),
	);
	await page.route('**/api/auth/sign_in', route =>
		route.fulfill({ status: 503, json: { error: 'Unavailable' } }),
	);
	await page.goto('/auth/sign-up');
	await page.getByLabel('Login').fill('alice');
	await page.getByLabel('Password', { exact: true }).fill('example123');
	await page.getByLabel('Confirm Password').fill('example123');
	await page.getByRole('button', { name: 'Sign Up' }).click();
	await expect(
		page.getByText('Your account was created', { exact: false }),
	).toBeVisible();
	await expect(page.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
		'href',
		'/auth/sign-in',
	);
});

test('a confirmed expired session redirects even if the cached session was valid', async ({
	page,
}) => {
	await mockApi(page, 6);
	await page.route('**/channels/6/liked?*', route =>
		route.fulfill({ status: 401, json: { error: 'Sign in required' } }),
	);
	await page.goto('/liked-videos');
	await expect(page).toHaveURL(/\/auth\/sign-in$/);
});

test('missing avatar keeps a visible channel link for a symbols-only name', async ({
	page,
}) => {
	await mockApi(page, 6);
	await page.route('**/api/channels/6', route =>
		route.fulfill({
			json: { ...channel, id: 6, name: '___', avatarUrl: null },
		}),
	);
	await page.goto('/channels/6');
	const avatar = page
		.getByRole('link', { name: 'Your channel' })
		.locator('img');
	await expect(avatar).toHaveAttribute('src', '/avatar-placeholder.svg');
	await expect
		.poll(() => avatar.evaluate(img => (img as HTMLImageElement).naturalWidth))
		.toBeGreaterThan(0);
	await expect(
		page.locator('main header img[src="/avatar-placeholder.svg"]'),
	).toBeVisible();
});

test('channel header offers a retry for temporary failures only', async ({
	page,
}) => {
	await mockApi(page);
	let status = 500;
	await page.route('**/api/channels/2', route =>
		route.fulfill({ status, json: { error: 'Unavailable' } }),
	);
	await page.goto('/channels/2');
	const error = page
		.getByRole('alert')
		.filter({ hasText: 'Could not load channel' });
	await expect(error).toBeVisible();
	status = 404;
	await error.getByRole('button', { name: 'Retry' }).click();
	const unavailable = page
		.getByRole('alert')
		.filter({ hasText: 'Channel unavailable' });
	await expect(unavailable).toBeVisible();
	await expect(unavailable.getByRole('button')).toHaveCount(0);
});
