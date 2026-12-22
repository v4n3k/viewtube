import { API_URL } from './constants';

export class HttpError extends Error {
	constructor(
		public readonly status: number,
		message: string,
	) {
		super(message);
		this.name = 'HttpError';
	}
}

type Options = Omit<RequestInit, 'body'> & {
	params?: Record<string, string | number | undefined>;
	timeout?: number;
};

function apiUrl(path: string, params?: Options['params']) {
	const url = new URL(API_URL + '/' + path.replace(/^\/+/, ''));
	for (const [key, value] of Object.entries(params ?? {})) {
		if (value !== undefined) url.searchParams.set(key, String(value));
	}
	return url.toString();
}

function failure(status: number, data: unknown) {
	const message =
		data &&
		typeof data === 'object' &&
		'error' in data &&
		typeof data.error === 'string'
			? data.error
			: 'Request failed (' + status + ')';
	return new HttpError(status, message);
}

async function request<T>(
	path: string,
	method: string,
	body?: unknown,
	options: Options = {},
): Promise<T> {
	const {
		params,
		timeout = typeof window === 'undefined'
			? 5000
			: body instanceof FormData
				? 120000
				: 20000,
		signal,
		...init
	} = options;

	const headers = new Headers(init.headers);
	const form = body instanceof FormData;

	if (body !== undefined && !form) {
		headers.set('Content-Type', 'application/json');
	}

	const deadline = timeout ? AbortSignal.timeout(timeout) : undefined;

	const combined =
		deadline && signal
			? AbortSignal.any([signal, deadline])
			: (deadline ?? signal);

	const response = await fetch(apiUrl(path, params), {
		credentials: 'include',
		...init,
		method,
		headers,
		body: form ? body : JSON.stringify(body),
		...(combined ? { signal: combined } : {}),
	});

	if (!response.ok) {
		throw failure(response.status, await response.json().catch(() => null));
	}

	if (response.status === 204) {
		return undefined as T;
	}

	return response.json();
}

export const http = {
	get: <T>(path: string, options?: Options) =>
		request<T>(path, 'GET', undefined, options),
	post: <T = void>(path: string, body?: unknown, options?: Options) =>
		request<T>(path, 'POST', body, options),
	patch: <T = void>(path: string, body?: unknown) =>
		request<T>(path, 'PATCH', body),
	delete: <T = void>(path: string, body?: unknown) =>
		request<T>(path, 'DELETE', body),
};

// Fetch has no portable upload progress event. Keep XHR isolated to large uploads.
export function upload<T>(
	path: string,
	form: FormData,
	signal: AbortSignal,
	onProgress: (percent: number) => void,
): Promise<T> {
	return new Promise((resolve, reject) => {
		signal.throwIfAborted();
		const xhr = new XMLHttpRequest();

		xhr.open('POST', apiUrl(path));
		xhr.withCredentials = true;
		xhr.timeout = 30 * 60 * 1000;
		xhr.responseType = 'json';
		const abort = () => xhr.abort();

		signal.addEventListener('abort', abort, { once: true });

		xhr.onloadend = () => signal.removeEventListener('abort', abort);

		xhr.upload.onprogress = event => {
			if (event.lengthComputable) {
				onProgress(Math.floor((event.loaded / event.total) * 100));
			}
		};

		xhr.onload = () =>
			xhr.status >= 200 && xhr.status < 300
				? resolve(xhr.response)
				: reject(failure(xhr.status, xhr.response));

		xhr.onerror = () =>
			reject(new Error('Upload failed. Check your connection.'));

		xhr.ontimeout = () => reject(new Error('Upload timed out.'));

		xhr.onabort = () =>
			reject(new DOMException('Upload cancelled', 'AbortError'));

		xhr.send(form);
	});
}
