import { test, expect, type Page, type Locator } from '@playwright/test';
import { channel, list, mockApi, serveClip, video } from './watchFixtures';

type Motion = Pick<
	AnimationEvent,
	'pseudoElement' | 'animationName' | 'elapsedTime'
> & { previewOnly?: boolean };

async function recordTransitions(page: Page) {
	const events: Motion[] = [];
	await page.exposeFunction('recordMotion', (event: Motion) =>
		events.push(event),
	);
	await page.addInitScript(() => {
		document.addEventListener('animationend', event => {
			if (!event.pseudoElement.startsWith('::view-transition')) return;
			const { pseudoElement, animationName, elapsedTime } = event;
			const sink = window as typeof window & {
				recordMotion(event: Motion): void;
			};
			const motion: Motion = { pseudoElement, animationName, elapsedTime };
			if (animationName === 'player-corners') {
				motion.previewOnly =
					!!document.querySelector('main [aria-busy=true] img') &&
					!document.querySelector(
						'video, canvas, [data-video-details], [data-comments]',
					);
			}
			sink.recordMotion(motion);
		});
	});
	return events;
}

async function loadedImageSource(image: Locator) {
	await expect(image).toBeVisible();
	return image.evaluate(async element => {
		const img = element as HTMLImageElement;
		await img.decode();
		return img.currentSrc;
	});
}

function playerTransitions(events: Motion[]) {
	return events.filter(
		event =>
			event.pseudoElement === '::view-transition-image-pair(video-17)' &&
			event.animationName === 'player-corners' &&
			event.elapsedTime > 0,
	).length;
}

async function delayResponse(page: Page, pattern: string) {
	let release!: () => void;
	const wait = new Promise<void>(resolve => {
		release = resolve;
	});
	await page.route(pattern, async route => {
		await wait;
		await route.fallback();
	});
	return release;
}

for (const width of [1280, 390]) {
	test(`sidebar animates both ways at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await mockApi(page);
		const events = await recordTransitions(page);
		await page.goto('/');
		const toggle = page.getByRole('button', { name: 'Toggle sidebar' });
		const sidebar = page.locator('aside');
		const preview = page.getByAltText('First recommendation');
		const desktop = width > 760;
		const duration = (pseudoElement: string) =>
			events.find(event => event.pseudoElement === pseudoElement)?.elapsedTime;
		await expect(toggle).toHaveAttribute('aria-expanded', String(desktop));

		for (const expanded of [!desktop, desktop]) {
			events.length = 0;
			const before = await preview.evaluate(image => image.clientWidth);
			if (desktop) {
				await sidebar.evaluate(el => {
					el.addEventListener(
						'transitionrun',
						() => {
							const motion = el.getAnimations()[0];
							motion.pause();
							motion.currentTime =
								Number(motion.effect!.getTiming().duration) / 2;
						},
						{ once: true },
					);
				});
			}
			await toggle.click();
			await expect(toggle).toHaveAttribute('aria-expanded', String(expanded));
			if (desktop) {
				await expect(sidebar).toHaveCSS('width', '132px');
				const middle = await preview.evaluate(image => image.clientWidth);
				await sidebar.evaluate(el => el.getAnimations()[0].play());
				await expect(sidebar).toHaveCSS('width', expanded ? '200px' : '64px');
				const after = await preview.evaluate(image => image.clientWidth);
				expect(after).not.toBe(before);
				expect(middle).toBeCloseTo((before + after) / 2, 0);
			} else if (expanded) {
				await expect(sidebar).toHaveCSS('width', '200px');
			} else {
				await expect(sidebar).toBeHidden();
			}
			const snapshot = expanded ? 'new' : 'old';
			const sidebarMotion = `::view-transition-${snapshot}(sidebar)`;
			await expect.poll(() => duration(sidebarMotion)).toBeGreaterThan(0);
			if (!desktop) {
				expect(await preview.evaluate(image => image.clientWidth)).toBe(before);
			}
		}
	});
}

test('video transition keeps the selected preview while details load', async ({
	page,
}) => {
	await mockApi(page);
	const events = await recordTransitions(page);
	await serveClip(page);
	const release = await delayResponse(page, '**/api/videos/17');
	await page.goto('/');
	const thumbnail = page.getByAltText('First recommendation');
	const src = await loadedImageSource(thumbnail);
	await page.getByRole('link', { name: 'First recommendation' }).click();
	try {
		await expect(
			page.getByRole('status', { name: 'Loading video' }),
		).toBeVisible();
		await expect(page.locator('main img')).toHaveJSProperty('currentSrc', src);
		await expect.poll(() => playerTransitions(events)).toBe(1);
	} finally {
		release();
	}
	await expect(page.locator('video')).toBeVisible();
	await page.getByRole('link', { name: 'Home', exact: true }).click();
	await expect(thumbnail).toBeVisible();
	await expect.poll(() => playerTransitions(events)).toBe(2);
	await expect
		.poll(() => events.some(event => event.animationName === 'page-in'))
		.toBe(true);
});

test('avatar transition selects one of several links to the same channel', async ({
	page,
}) => {
	await mockApi(page);
	const events = await recordTransitions(page);
	await serveClip(page);
	await page.goto('/videos/17');
	const comment = page.getByRole('listitem').filter({ hasText: 'Thread 70' });
	await comment.getByRole('link', { name: 'Studio', exact: true }).click();
	await expect(page.getByRole('heading', { name: 'Studio' })).toBeVisible();
	await expect
		.poll(() =>
			events.filter(event =>
				event.pseudoElement.startsWith('::view-transition-group(avatar-'),
			),
		)
		.toHaveLength(1);
});

test('auth transition between forms', async ({ page }) => {
	const events = await recordTransitions(page);
	await page.goto('/auth/sign-in');
	await page.getByRole('link', { name: "Don't have an account?" }).click();
	await expect(page.getByLabel('Confirm Password')).toBeVisible();
	await expect
		.poll(() =>
			events.some(
				event =>
					event.animationName === 'auth-slide' &&
					event.elapsedTime > 0 &&
					event.pseudoElement.startsWith('::view-transition-new'),
			),
		)
		.toBe(true);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.getByRole('link', { name: 'Already have an account?' }).click();
	await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
	await expect
		.poll(() =>
			events.some(
				event =>
					event.animationName === 'auth-slide' &&
					event.elapsedTime === 0 &&
					event.pseudoElement.startsWith('::view-transition-new'),
			),
		)
		.toBe(true);
});

test('video transition uses prefetched details and keeps playback interactive', async ({
	page,
}) => {
	await mockApi(page);
	await serveClip(page);
	const events = await recordTransitions(page);
	let calls = 0;
	await page.route('**/api/videos/17', async route => {
		calls++;
		await route.fallback();
	});
	await page.goto('/channels/2');
	const card = page.getByRole('link', { name: video.title });
	const prefetched = page.waitForResponse('**/api/videos/17');
	await card.focus();
	await prefetched;
	await card.press('Enter');
	await expect(page.locator('video')).toBeVisible();
	await expect.poll(() => playerTransitions(events)).toBe(1);
	expect(
		events.find(event => event.animationName === 'player-corners')?.previewOnly,
	).toBe(true);
	await expect(page.getByText('Thread 45')).toBeVisible();
	await page
		.getByRole('group', { name: 'Playback controls' })
		.getByRole('button', { name: 'Play', exact: true })
		.click();
	await expect(page.locator('video')).toHaveJSProperty('paused', false);
	expect(calls).toBe(1);
});

test('touch starts loading before navigation and reduced motion skips expansion', async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await mockApi(page);
	await serveClip(page);
	const events = await recordTransitions(page);
	await page.goto('/channels/2');
	const card = page.getByRole('link', { name: video.title });
	const prefetched = page.waitForResponse('**/api/videos/17');
	await card.dispatchEvent('pointerdown', {
		pointerType: 'touch',
		isPrimary: true,
		button: 0,
	});
	await prefetched;
	await expect(page).toHaveURL('/channels/2');
	await card.dispatchEvent('click');
	await expect(page.locator('video')).toBeVisible();
	await expect(page.getByText('Thread 45')).toBeVisible();
	expect(playerTransitions(events)).toBe(0);
});

test('skipping the expansion still mounts the player and comments', async ({
	page,
}) => {
	await mockApi(page);
	await serveClip(page);
	await page.goto('/channels/2');
	const card = page.getByRole('link', { name: video.title });
	await expect(card).toBeVisible();
	await page.evaluate(() => {
		document.addEventListener('animationstart', event => {
			if (event.animationName !== 'player-corners') return;
			const transition = (
				document as Document & { activeViewTransition?: ViewTransition }
			).activeViewTransition;
			transition?.skipTransition();
			document.body.dataset.skipped = String(!!transition);
		});
	});
	await card.click();
	await expect(page.locator('body')).toHaveAttribute('data-skipped', 'true');
	await expect(page.locator('video')).toBeVisible();
	await expect(page.getByText('Thread 45')).toBeVisible();
});

test('avatar link keeps the clicked image while the channel loads', async ({
	page,
}) => {
	await mockApi(page);
	const events = await recordTransitions(page);
	const release = await delayResponse(page, '**/api/channels/2');
	await page.goto('/');
	const avatar = page.getByRole('link', { name: 'Open channel Studio' });
	const src = await loadedImageSource(avatar.locator('img'));
	try {
		await avatar.click();
		await expect(
			page.locator('main header[aria-busy=true] img'),
		).toHaveJSProperty('currentSrc', src);
		await expect
			.poll(() =>
				events.some(event =>
					event.pseudoElement.startsWith('::view-transition-group(avatar-'),
				),
			)
			.toBe(true);
	} finally {
		release();
	}
	await expect(page.getByRole('heading', { name: channel.name })).toBeVisible();
});

for (const fromCard of [false, true]) {
	test(`ambient fade ${fromCard ? 'survives the thumbnail upgrade' : 'waits for the first poster'}`, async ({
		page,
	}) => {
		await page.emulateMedia({
			colorScheme: 'dark',
			reducedMotion: 'no-preference',
		});
		await mockApi(page);
		await serveClip(page);
		await page.route('**/api/videos/17', route =>
			route.fulfill({ json: { ...video, previewUrl: '/poster.svg' } }),
		);
		await page.route('**/poster.svg', route =>
			route.fulfill({
				contentType: 'image/svg+xml',
				body: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="36"><rect width="64" height="36" fill="red"/></svg>',
			}),
		);
		const release = await delayResponse(page, '**/poster.svg');
		// Hold the first fade mid-transition so network timing cannot hide a restart.
		await page.addInitScript(() => {
			document.addEventListener('transitionstart', event => {
				const canvas = event.target;
				if (
					!(canvas instanceof HTMLCanvasElement) ||
					event.propertyName !== 'opacity'
				)
					return;
				const fade = canvas.getAnimations()[0];
				if (!fade || canvas.dataset.fade) return;
				fade.pause();
				fade.currentTime = 130;
				canvas.dataset.fade = 'paused';
				fade.oncancel = () => {
					canvas.dataset.fade = 'cancelled';
				};
			});
		});
		const glow = page.locator('canvas');
		try {
			if (fromCard) {
				await page.goto('/');
				await loadedImageSource(page.getByAltText('First recommendation'));
				await page.getByRole('link', { name: 'First recommendation' }).click();
				await expect(glow).toHaveAttribute('data-fade', 'paused');
			} else {
				await page.goto('/videos/17', { waitUntil: 'domcontentloaded' });
				await expect(glow).toBeAttached();
				await page.waitForFunction(
					() => document.querySelector('video')!.readyState >= 2,
				);
				await expect(glow).toHaveCSS('opacity', '0');
			}
		} finally {
			release();
		}
		await expect
			.poll(() =>
				glow.evaluate(
					(canvas: HTMLCanvasElement) =>
						canvas.getContext('2d')!.getImageData(0, 0, 1, 1).data[0],
				),
			)
			.toBe(255);
		await expect(glow).toHaveAttribute('data-fade', 'paused');
		await glow.evaluate(canvas => canvas.getAnimations()[0].play());
		await expect(glow).toHaveCSS('opacity', '0.65');
	});
}

test('missing full-size poster keeps the preview on the player', async ({
	page,
}) => {
	await mockApi(page);
	await serveClip(page);
	await page.route('**/api/videos/17', route =>
		route.fulfill({ json: { ...video, previewUrl: undefined } }),
	);
	await page.goto('/');
	const thumbnail = page.getByAltText('First recommendation');
	const src = await loadedImageSource(thumbnail);
	await page.getByRole('link', { name: 'First recommendation' }).click();
	await expect(page.locator('video')).toHaveJSProperty('poster', src);
});

test('my channel name opens the channel with its avatar transition', async ({
	page,
}) => {
	await mockApi(page, 6);
	await page.route('**/api/me/channels', route =>
		route.fulfill({ json: [{ ...channel, createdAt: video.createdAt }] }),
	);
	const events = await recordTransitions(page);
	await page.goto('/my-channels');
	await page.getByRole('link', { name: channel.name, exact: true }).click();
	await expect(page).toHaveURL('/channels/2');
	await expect(page.getByRole('heading', { name: channel.name })).toBeVisible();
	await expect
		.poll(() => events)
		.toContainEqual(
			expect.objectContaining({
				pseudoElement: expect.stringMatching(
					/^::view-transition-group\(avatar-/,
				),
			}),
		);
});

test('my video title opens the player from its own preview', async ({
	page,
}) => {
	await mockApi(page, 6);
	await serveClip(page);
	await page.route('**/channels/6/my-videos?*', route =>
		route.fulfill({
			json: list([{ ...video, visibility: 'public', commentsCount: 2 }]),
		}),
	);
	const events = await recordTransitions(page);
	await page.goto('/my-videos');
	await page.getByRole('link', { name: video.title }).click();
	await expect(page.locator('video')).toBeVisible();
	await expect.poll(() => playerTransitions(events)).toBe(1);
});
