import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
	vi.unstubAllEnvs();
	vi.resetModules();
});

it('requests video details through the guest origin in the browser', async () => {
	vi.stubEnv('NEXT_PUBLIC_API_URL', '/api');
	vi.stubGlobal('window', { location: { origin: 'https://guest.example' } });
	const fetch = vi.fn().mockResolvedValue(Response.json({ id: 151 }));
	vi.stubGlobal('fetch', fetch);
	const { http } = await import('@/shared/api/httpClient/httpClient');
	await http.get('/videos/151');
	expect(fetch).toHaveBeenCalledWith(
		'https://guest.example/api/videos/151',
		expect.objectContaining({ credentials: 'include' }),
	);
});

it('uses the loopback API for server-side guest requests', async () => {
	vi.stubEnv('NEXT_PUBLIC_API_URL', '/api');
	const { API_URL } = await import('@/shared/api/httpClient/constants');
	expect(API_URL).toBe('http://127.0.0.1:4200/api');
});

it('routes signed local videos and private previews through the guest gateway', async () => {
	vi.stubEnv('NEXT_PUBLIC_API_URL', '/api');
	const origin = 'http://127.0.0.1:8333';
	const video =
		'/viewtube/videos/2/movie.mp4?X-Amz-Credential=a%2Fb&X-Amz-Signature=c';
	const preview = '/viewtube/previews/2/image?X-Amz-Signature=d';
	const fetch = vi
		.fn()
		.mockResolvedValueOnce(
			Response.json({
				videoUrl: origin + video,
				previewUrl: '/media/previews/17',
			}),
		)
		.mockResolvedValueOnce(
			Response.json({ items: [{ previewUrl: origin + preview }] }),
		);
	vi.stubGlobal('fetch', fetch);
	const { getVideoById, getMyVideos } =
		await import('@/entities/video/api/api');
	expect(await getVideoById(17)).toEqual({
		videoUrl: '/local-s3' + video,
		previewUrl: '/media/previews/17',
	});
	const mine = await getMyVideos(
		2,
		{ page: 1, limit: 30 },
		new AbortController().signal,
	);
	expect(mine.items[0].previewUrl).toBe('/local-s3' + preview);
});

it('preserves an absolute API origin outside the demo', async () => {
	vi.stubEnv('NEXT_PUBLIC_API_URL', 'https://api.example/api/');
	vi.stubGlobal('window', { location: { origin: 'https://app.example' } });
	const { API_URL } = await import('@/shared/api/httpClient/constants');
	expect(API_URL).toBe('https://api.example/api');
});
