export const API_URL = (
	process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4200/api'
).replace(/\/+$/, '');

export const PAGINATION_LIMIT = 30;
