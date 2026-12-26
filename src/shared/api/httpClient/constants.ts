const configuredUrl =
	process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4200/api';

// A relative API path uses the guest gateway in browsers. SSR has no browser origin.
export const API_URL = (
	configuredUrl.startsWith('/')
		? new URL(
				configuredUrl,
				typeof window === 'undefined'
					? 'http://127.0.0.1:4200'
					: window.location.origin,
			).href
		: configuredUrl
).replace(/\/+$/, '');

export const PAGINATION_LIMIT = 30;
