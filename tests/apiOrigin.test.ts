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

it('preserves an absolute API origin outside the demo', async () => {
	vi.stubEnv('NEXT_PUBLIC_API_URL', 'https://api.example/api/');
	vi.stubGlobal('window', { location: { origin: 'https://app.example' } });
	const { API_URL } = await import('@/shared/api/httpClient/constants');
	expect(API_URL).toBe('https://api.example/api');
});
