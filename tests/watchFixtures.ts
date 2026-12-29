import { readFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';

export const image =
	'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
export const channel = {
	id: 2,
	name: 'Studio',
	avatarUrl: image,
	bannerUrl: image,
	description: 'About',
	isSubscribed: false,
	videosCount: 1,
	subscribersCount: 5,
};
export const video = {
	id: 17,
	title: 'Guest playback',
	description: 'Demo clip',
	videoUrl: '/test.webm',
	previewUrl: image,
	channelId: channel.id,
	channelName: channel.name,
	channelAvatar: channel.avatarUrl,
	accentColor: '#123456',
	createdAt: '2025-01-01T12:00:00Z',
	views: 10,
	duration: 20,
	channel,
	allowComments: true,
	likesCount: 12300,
	isLiked: false,
	isSaved: false,
	isDisliked: false,
};
export const list = (items: unknown[]) => ({
	items,
	currentPage: 1,
	totalPages: 1,
	totalItems: items.length,
});
export async function mockApi(page: Page, viewer: number | null = null) {
	if (viewer !== null)
		await page.context().addCookies([
			{
				name: 'authToken',
				value: 'fixture-' + viewer,
				url: 'http://127.0.0.1:3317',
				httpOnly: true,
			},
		]);
	const comments = [45, 70].map(id => ({
		id,
		channel,
		videoId: 17,
		text: 'Thread ' + id,
		createdAt: video.createdAt,
		parentCommentId: null,
		repliesCount: id === 45 ? 1 : 0,
	}));
	const posted: { parentCommentId: number | null; text: string }[] = [];
	const threads: string[] = [];
	const commentPages: string[] = [];
	let liked = false;
	await page.route('**/test.webm', route => route.fulfill({ status: 204 }));
	await page.route('http://127.0.0.1:4327/api/**', async route => {
		const req = route.request();
		const path = new URL(req.url()).pathname.slice(4);
		const json = (data: unknown) =>
			route.fulfill({
				contentType: 'application/json',
				body: JSON.stringify(data),
			});
		if (path === '/auth/check_token')
			return json(
				viewer !== null
					? { channelId: viewer || null, userId: 1, login: 'alice' }
					: null,
			);
		if (path === '/channels/6/liked') return json(list(liked ? [video] : []));
		if (path === '/videos/17')
			return json({
				...video,
				likesCount: video.likesCount + Number(liked),
				isLiked: liked,
			});
		if (path === '/channels/6/videos/17/like') {
			liked = true;
			return route.fulfill({ status: 204 });
		}
		if (path === '/channels/2' || path === '/channels/6') return json(channel);
		if (path === '/channels/2/videos') return json(list([video]));
		if (path === '/comments/17') {
			commentPages.push(req.url());
			return json(
				list([
					...posted
						.filter(p => !p.parentCommentId)
						.map((p, i) => ({ ...comments[1], ...p, id: 100 + i })),
					...comments,
				]),
			);
		}
		if (path === '/comments') {
			const body = req.postDataJSON();
			posted.push(body);
			const parent = comments.find(item => item.id === body.parentCommentId);
			if (parent) parent.repliesCount++;
			return json({
				id: 100 + posted.length,
				parentRepliesCount: parent?.repliesCount,
			});
		}
		if (path.endsWith('/replies')) {
			threads.push(path);
			const id = Number(path.split('/')[2]);
			return json(
				list([
					...posted
						.filter(p => p.parentCommentId === id)
						.map((p, i) => ({ ...comments[0], ...p, id: 120 + i })),
					...(id === 45
						? [
								{
									...comments[0],
									id: 90,
									parentCommentId: id,
									text: 'Original reply',
								},
							]
						: []),
				]),
			);
		}
		return route.fulfill({ status: 404, json: { error: 'Missing' } });
	});
	return { posted, threads, commentPages };
}

// A short, silent clip with an orange first half and a blue second half.
export async function serveClip(page: Page) {
	const body = await readFile('tests/fixtures/ambient.webm');
	await page.route('**/test.webm', route => {
		const range = route.request().headers().range;
		const start = Number(range?.match(/^bytes=(\d+)-/)?.[1] ?? 0);
		return route.fulfill({
			status: range ? 206 : 200,
			contentType: 'video/webm',
			headers: {
				'Accept-Ranges': 'bytes',
				...(range && {
					'Content-Range': `bytes ${start}-${body.length - 1}/${body.length}`,
				}),
			},
			body: body.subarray(start),
		});
	});
}
