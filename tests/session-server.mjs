import { createServer } from 'node:http';

let previewPublic = true;

// Playwright routes only intercept browser requests. Next reads this fixture during SSR.
createServer((req, res) => {
	if (
		req.url === '/api/media/previews/17' ||
		req.url === '/api/media/avatars/2'
	) {
		if (req.method === 'PATCH') {
			previewPublic = !previewPublic;
			res.writeHead(204).end();
			return;
		}
		if (!previewPublic && req.url === '/api/media/previews/17') {
			res.writeHead(404).end();
			return;
		}
		res.setHeader('Content-Type', 'image/png');
		res.setHeader('Cache-Control', 'public, max-age=60');
		res.end(
			Buffer.from(
				'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
				'base64',
			),
		);
		return;
	}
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
				items: [
					{
						id: 17,
						title: 'First recommendation',
						previewUrl: '/media/previews/17',
						channelId: 2,
						channelName: 'Studio',
						channelAvatar: '/media/avatars/2',
						accentColor: '#123456',
						createdAt: new Date(Date.now() - 150 * 60_000).toISOString(),
						views: 10,
						duration: 20,
					},
				],
				currentPage: 1,
				totalPages: 2,
				totalItems: 2,
			}),
		);
		return;
	}
	res.writeHead(404).end('{}');
}).listen(4327, '127.0.0.1');
