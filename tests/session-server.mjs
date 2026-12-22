import { createServer } from 'node:http';

// Playwright routes only intercept browser requests. Next reads this fixture during SSR.
createServer((req, res) => {
	res.setHeader('Content-Type', 'application/json');
	if (req.url === '/api/auth/check_token') {
		const token = req.headers.cookie?.match(
			/(?:^|; )authToken=fixture-(\d+)/,
		)?.[1];
		res.end(
			JSON.stringify(
				token
					? { userId: 1, login: 'alice', channelId: Number(token) || null }
					: null,
			),
		);
		return;
	}
	if (req.url?.startsWith('/api/videos?')) {
		res.end(
			JSON.stringify({
				items: [],
				currentPage: 1,
				totalPages: 0,
				totalItems: 0,
			}),
		);
		return;
	}
	res.writeHead(404).end('{}');
}).listen(4327, '127.0.0.1');
