import { returnFromVideo } from '@/entities/video/lib/transitions';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { chartInterval } from '@/shared/lib/useChartTimeRange/useChartTimeRange';
import { describe, expect, it, vi } from 'vitest';
import { QueryClient, dehydrate, hydrate } from '@tanstack/react-query';
import {
	http,
	HttpError,
	isResourceUnavailableError,
	keys,
	nextPage,
} from '@/shared/api';
import {
	feedOptions,
	recommendations,
	refreshCatalog,
} from '@/entities/video/api/queries';
import { formatDateAgo } from '@/shared/lib/format';
import { TimeProvider } from '@/shared/lib/time';
import { RelativeTime } from '@/shared/ui/RelativeTime';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { formatDuration } from '@/entities/video/lib/formatters';
import { uploadVideoFormSchema } from '@/features/video/uploadVideo/model/uploadVideoFormSchema';

describe('API', () => {
	it('distinguishes unavailable resources from transient request failures', () => {
		for (const status of [401, 403, 404]) {
			expect(
				isResourceUnavailableError(new HttpError(status, 'Unavailable')),
			).toBe(true);
		}
		for (const error of [
			null,
			new Error('Offline'),
			new HttpError(400, 'Bad request'),
			new HttpError(500, 'Server error'),
		]) {
			expect(isResourceUnavailableError(error)).toBe(false);
		}
	});
	it('passes query parameters, credentials and abort signal to fetch', async () => {
		const fetch = vi.fn().mockResolvedValue(Response.json({ items: [] }));
		vi.stubGlobal('fetch', fetch);
		const controller = new AbortController();
		await http.get('/videos', {
			signal: controller.signal,
			params: { page: 1, limit: 30 },
		});
		expect(fetch).toHaveBeenCalledWith(
			expect.stringMatching(/\/videos\?page=1&limit=30$/),
			expect.objectContaining({
				credentials: 'include',
				signal: expect.any(AbortSignal),
			}),
		);
		const combined = fetch.mock.calls[0][1].signal;
		expect(combined.aborted).toBe(false);
		controller.abort();
		expect(combined.aborted).toBe(true);
	});
	it('keeps form boundaries and accepts empty success responses', async () => {
		const fetch = vi
			.fn()
			.mockResolvedValue(new Response(null, { status: 204 }));
		vi.stubGlobal('fetch', fetch);
		const body = new FormData();
		await expect(http.post('/channels', body)).resolves.toBeUndefined();
		expect(fetch.mock.calls[0][1].headers.has('content-type')).toBe(false);
		expect(fetch.mock.calls[0][1].body).toBe(body);
	});
	it('preserves useful API errors', async () => {
		vi.stubGlobal(
			'fetch',
			vi
				.fn()
				.mockResolvedValue(
					Response.json({ error: 'Not available' }, { status: 404 }),
				),
		);
		await expect(http.get('/videos/1')).rejects.toMatchObject({
			name: HttpError.name,
			status: 404,
			message: 'Not available',
		});
	});
});
describe('data ownership and pagination', () => {
	it('hydrates recommendations without a second request', async () => {
		const fetch = vi.fn().mockResolvedValue(
			Response.json({
				items: [{ id: 12 }],
				currentPage: 1,
				totalPages: 1,
				totalItems: 1,
			}),
		);
		vi.stubGlobal('fetch', fetch);
		const server = new QueryClient();
		await server.prefetchInfiniteQuery(recommendations());
		const browser = new QueryClient({
			defaultOptions: { queries: { staleTime: 60000 } },
		});
		hydrate(browser, dehydrate(server));
		const result = await browser.fetchInfiniteQuery(recommendations());
		expect(result.pages[0].items[0].id).toBe(12);
		expect(fetch).toHaveBeenCalledTimes(1);
		expect(fetch.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
	});
	it('keeps viewer caches separate and invalidates affected feeds', async () => {
		const client = new QueryClient();
		const queries = [
			keys.video(1, 2),
			keys.video(1, null),
			keys.feed('liked', 2),
			keys.feed('videos', 3),
			keys.recommendations,
		];
		for (const key of queries) client.setQueryData(key, 'data');
		client.setQueryData(keys.video(2, 2), 'other');
		await refreshCatalog(client, { channelId: 3, videoId: 1, kind: 'publish' });
		for (const key of queries)
			expect(client.getQueryState(key)?.isInvalidated).toBe(true);
		expect(client.getQueryState(keys.video(2, 2))?.isInvalidated).toBe(false);
		expect(feedOptions('history', null).enabled).toBe(false);
	});
	it('stops at the final page or empty feed', () => {
		expect(nextPage({ currentPage: 1, totalPages: 2 })).toBe(2);
		expect(nextPage({ currentPage: 2, totalPages: 2 })).toBeUndefined();
		expect(nextPage({ currentPage: 1, totalPages: 0 })).toBeUndefined();
	});
	it('refreshes cached searches when a video becomes public or hidden', async () => {
		const client = new QueryClient();
		const search = keys.videoSearch('Studio');
		const channels = keys.channelSearch('Studio', 3);
		client.setQueryData(channels, { pages: [] });
		for (const kind of ['upload', 'publish', 'hide', 'delete'] as const) {
			client.setQueryData(search, { pages: [{ items: [] }] });
			await refreshCatalog(client, { channelId: 2, videoId: 17, kind });
			expect(client.getQueryState(search)?.isInvalidated).toBe(true);
		}
		expect(client.getQueryState(channels)?.isInvalidated).toBe(true);
	});
});
it('renders relative time in server HTML using the supplied clock', () => {
	const date = '2026-03-01T01:00:00+03:00';
	const html = renderToStaticMarkup(
		createElement(
			TimeProvider,
			{ initialNow: Date.parse('2026-02-28T22:02:00Z') },
			createElement(RelativeTime, { date }),
		),
	);
	expect(html).toBe(
		'<time dateTime="2026-02-28T22:00:00.000Z">2 minutes ago</time>',
	);
});
it('formats dates and durations', () => {
	expect(formatDuration(3661)).toBe('1:01:01');
	const now = Date.parse('2026-03-01T12:00:00Z');
	expect(formatDateAgo(new Date(now - 120000), now)).toBe('2 minutes ago');
	expect(formatDateAgo('2026-03-01T14:58:00+03:00', now)).toBe('2 minutes ago');
	expect(formatDateAgo('invalid', now)).toBe('Invalid date');
	expect(formatDateAgo(new Date(now), now)).toBe('just now');
});
it('rejects invalid media and oversized uploads before dispatch', () => {
	const form = {
		title: 'Test',
		description: 'Video',
		videoFile: new File(['test'], 'video.webm', { type: 'video/webm' }),
		previewFile: new File(['image'], 'image.png', { type: 'image/png' }),
	};
	expect(uploadVideoFormSchema.safeParse(form).success).toBe(true);
	expect(
		uploadVideoFormSchema.safeParse({ ...form, videoFile: form.previewFile })
			.success,
	).toBe(false);
	Object.defineProperty(form.videoFile, 'size', { value: 801 * 1024 * 1024 });
	expect(uploadVideoFormSchema.safeParse(form).success).toBe(false);
});

it('computes exact UTC hour and calendar boundaries across a month change', () => {
	const now = Date.parse('2026-03-01T19:41:30Z');
	const created = new Date('2025-12-01T14:00Z');
	expect(chartInterval('24h', created, now)).toEqual({
		startDate: '2026-02-28T19:41:30.000Z',
		endDate: '2026-03-01T19:41:30.000Z',
		granularity: 'hour',
	});
	expect(chartInterval('7d', created, now)).toEqual({
		startDate: '2026-02-23T00:00:00.000Z',
		endDate: '2026-03-02T00:00:00.000Z',
		granularity: 'day',
	});
	expect(chartInterval('All time', created, now).startDate).toBe(
		'2025-12-01T00:00:00.000Z',
	);
});
it('upload validation trims text and rejects whitespace before sending files', () => {
	const form = {
		title: '  demo ',
		description: '  Details ',
		videoFile: new File(['ok'], 'a.webm', { type: 'video/webm' }),
		previewFile: new File(['ok'], 'a.jpg', { type: 'image/jpeg' }),
	};
	expect(uploadVideoFormSchema.parse(form)).toMatchObject({
		title: 'demo',
		description: 'Details',
	});
	expect(uploadVideoFormSchema.safeParse({ ...form, title: ' ' }).success).toBe(
		false,
	);
	expect(
		uploadVideoFormSchema.safeParse({ ...form, description: ' ' }).success,
	).toBe(false);
});
it('upload only refreshes the affected catalogs', async () => {
	const client = new QueryClient();
	const unrelated = [
		keys.feed('videos', 8),
		keys.feed('liked', 6),
		keys.feed('my-videos', 8),
		keys.channel(8, 6),
	];
	const affected = [
		keys.feed('videos', 6),
		keys.recommendations,
		keys.feed('my-videos', 6),
		keys.channel(6, 6),
	];
	for (const key of [...unrelated, ...affected]) client.setQueryData(key, {});
	await refreshCatalog(client, { kind: 'upload', channelId: 6 });
	for (const key of unrelated)
		expect(client.getQueryState(key)?.isInvalidated).toBe(false);
	for (const key of affected)
		expect(client.getQueryState(key)?.isInvalidated).toBe(true);
});

it('only starts a return transition from a video watch page', () => {
	expect(returnFromVideo(PATH_GENERATORS.video(17))).toEqual(['close-video']);
	for (const path of [
		null,
		'/',
		PATH_GENERATORS.videoStats(17),
		PATH_GENERATORS.video('invalid'),
		PATH_GENERATORS.channel(17),
	]) {
		expect(returnFromVideo(path)).toBeUndefined();
	}
});
