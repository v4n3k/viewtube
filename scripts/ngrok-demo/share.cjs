const http = require('node:http');
const { randomBytes } = require('node:crypto');
const { spawn } = require('node:child_process');
const localOnly = process.argv.includes('--check-local');
const nextPort = localOnly ? 3477 : 3467;
const guestPort = localOnly ? 3478 : 3468;
const localOrigin = 'http://127.0.0.1:' + guestPort;
let demoOrigin = localOrigin;
const key = randomBytes(24).toString('hex');
const cookie = '__Host-viewtube_demo=' + key;
const sessionCookie = '__Host-viewtube_session=';
const cookieOptions = '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=';
const guest = http.createServer((req, res) => {
	res.setHeader('Cache-Control', 'private, no-store');
	res.setHeader('Referrer-Policy', 'same-origin');
	res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
	res.setHeader('X-Frame-Options', 'DENY');
	const empty = (status, headers = {}) =>
		res.writeHead(status, { 'Content-Length': '0', ...headers }).end();
	const deny = (status = 404) => empty(status);
	const read = ['GET', 'HEAD'].includes(req.method);
	if (read && req.url === '/invite/' + key) {
		return empty(303, {
			'set-cookie': cookie + cookieOptions + 10800,
			location: '/',
		});
	}
	const cookies = (req.headers.cookie || '').split(/;\s*/);
	if (!cookies.includes(cookie)) return deny();
	const path = req.url.split('?')[0];
	const api = /^\/api\/[\w/-]+$/.test(path);
	const media =
		req.method === 'GET' &&
		/^\/local-s3\/[a-z0-9-]+\/(?:videos|previews)\/\d+\/[a-f0-9-]{36}(?:\.(?:mp4|webm))?$/.test(
			path,
		) &&
		/[?&]X-Amz-Signature=[a-f0-9]{64}(?:&|$)/.test(req.url);
	if (!read) {
		if (!api || !['POST', 'PATCH', 'DELETE'].includes(req.method))
			return deny(405);
		// Validate the browser origin here. The local API only knows localhost.
		if (req.headers.origin !== demoOrigin) return deny(403);
	}
	const page =
		/^\/(|subscriptions|my-videos|my-channels|history|watch-later|liked-videos|upload-video|create-channel|videos\/\d+(\/statistics)?|channels\/\d+|results|auth\/sign-(in|up)|favicon\.ico|avatar-placeholder\.svg|media\/(avatars|banners|previews)\/\d+|_next\/image|_next\/static\/(?:[\w.\-/()\[\]]|%(?:5[BbDd]|28|29))+)$/.test(
			path,
		);
	if ((!api && !page && !media) || path.includes('..')) return deny();
	const headers = {};
	// Both Next.js and the API read authToken. Keep the invitation on the gateway.
	const session = cookies.find(c => c.startsWith(sessionCookie));
	if (session && !media)
		headers.cookie = 'authToken=' + session.slice(sessionCookie.length);
	if (media && req.headers.range) headers.range = req.headers.range;
	if (!read) {
		for (const h of ['content-type', 'content-length']) {
			if (req.headers[h]) headers[h] = req.headers[h];
		}
	}
	for (const h of [
		'accept',
		'accept-encoding',
		'accept-language',
		'rsc',
		'next-router-state-tree',
		'next-router-prefetch',
		'next-router-segment-prefetch',
		'next-url',
		'user-agent',
	]) {
		if (req.headers[h]) headers[h] = req.headers[h];
	}
	const proxy = http.request(
		{
			host: '127.0.0.1',
			port: media ? 8333 : api ? 4200 : nextPort,
			path: media ? req.url.slice('/local-s3'.length) : req.url,
			method: req.method,
			headers,
			agent: false,
		},
		up => {
			if (api) {
				// An expired session can be cleared and replaced in the same response.
				const auth = up.headers['set-cookie']?.findLast(c =>
					c.startsWith('authToken='),
				);
				if (auth) {
					const token = auth.split(';', 1)[0].slice('authToken='.length);
					res.setHeader(
						'Set-Cookie',
						sessionCookie + token + cookieOptions + (token ? 10800 : 0),
					);
				}
			} else if (up.headers.location?.match(/^\/(?!\/)/)) {
				res.setHeader('Location', up.headers.location);
			}
			for (const h of [
				'content-type',
				'content-length',
				'accept-ranges',
				'content-range',
				'content-encoding',
				'vary',
				'link',
				'content-disposition',
				'x-content-type-options',
			]) {
				if (up.headers[h]) res.setHeader(h, up.headers[h]);
			}
			res.writeHead(up.statusCode);
			up.on('error', err => {
				console.error('Обрыв ответа', api ? 'API' : 'Next.js', err.code);
				res.destroy();
			}).pipe(res);
		},
	);
	proxy.setTimeout(read ? 30000 : 120000, () => proxy.destroy());
	proxy.on('error', err => {
		if (res.destroyed) return;
		console.error('Ошибка запроса', api ? 'API' : 'Next.js', err.code);
		if (!res.headersSent) deny(502);
		else res.destroy();
	});
	res.on('close', () => proxy.destroy());
	if (read) proxy.end();
	else req.pipe(proxy);
});
guest.keepAliveTimeout = 75000;
guest.headersTimeout = 80000;
guest.on('clientError', (err, socket) => {
	if (err.code === 'ECONNRESET' || !socket.writable) return socket.destroy();
	console.error('Ошибка HTTP на гостевом сервере', err.code);
	socket.end(
		'HTTP/1.1 400 Bad Request\r\nConnection: close\r\nContent-Length: 0\r\n\r\n',
	);
});
const ngrok = require('@ngrok/ngrok');
const { readFileSync, writeFileSync } = require('node:fs');
const buildId = readFileSync('.next/BUILD_ID', 'utf8').trim();
const { once } = require('node:events');
const { setTimeout: delay } = require('node:timers/promises');
let next,
	listener,
	closing = false;
async function stop(code = 0) {
	if (closing) return;
	closing = true;
	process.exitCode = code;
	setTimeout(() => process.exit(code), 3000).unref();
	guest.close();
	guest.closeAllConnections();
	next?.kill('SIGTERM');
	if (listener) await listener.close().catch(() => {});
	process.exit(code);
}
for (const ev of ['SIGINT', 'SIGTERM', 'SIGHUP'])
	process.once(ev, () => stop());
function report(message) {
	console.log(message);
	try {
		writeFileSync(
			__dirname + '/ngrok-status.txt',
			new Date().toISOString() + ' ' + message + '\n',
			{ mode: 0o600 },
		);
	} catch {}
}
async function verify(origin) {
	const headers = { 'ngrok-skip-browser-warning': '1' };
	for (const [path, status] of [
		['/', 404],
		['/invite/' + key, 303],
		['/', 200],
		['/api/auth/check_token', 200],
		['/avatar-placeholder.svg', 200],
	]) {
		const res = await fetch(origin + path, {
			headers,
			redirect: 'manual',
			signal: AbortSignal.timeout(12000),
		});
		const error = res.headers
			.get('ngrok-error-code')
			?.match(/ERR_NGROK_\d+/)?.[0];
		const body = await res.text();
		if (error || res.status !== status)
			throw Error(
				error || 'HTTP ' + res.status + ' (' + path.split('/')[1] + ')',
			);
		if (status === 404) continue;
		if (status === 303) {
			if (
				res.headers.get('location') !== '/' ||
				!res.headers.get('set-cookie')?.startsWith(cookie + ';')
			)
				throw Error('INVITE');
			headers.cookie = cookie;
		} else if (path === '/' && !body.includes('</html>')) throw Error('HTML');
		else if (path === '/avatar-placeholder.svg' && !body.includes('<svg'))
			throw Error('SVG');
		else if (path.startsWith('/api/')) JSON.parse(body);
	}
	// Exercise the real login and logout endpoints without storing credentials.
	const login = origin + '/api/auth/sign_in';
	const post = {
		method: 'POST',
		headers: { ...headers, origin, 'content-type': 'application/json' },
		body: '{}',
		redirect: 'manual',
	};
	const denied = await fetch(login, {
		...post,
		headers: { ...post.headers, origin: 'https://other.invalid' },
		signal: AbortSignal.timeout(12000),
	});
	if (denied.status !== 403) throw Error('ORIGIN');
	const invalid = await fetch(login, {
		...post,
		signal: AbortSignal.timeout(12000),
	});
	if (
		invalid.status !== 400 ||
		(await invalid.json()).error !== 'Invalid credentials'
	)
		throw Error('SIGN_IN');
	const logout = await fetch(origin + '/api/auth/sign_out', {
		...post,
		signal: AbortSignal.timeout(12000),
	});
	if (
		logout.status !== 204 ||
		!logout.headers
			.get('set-cookie')
			?.startsWith(sessionCookie + cookieOptions + '0')
	)
		throw Error('SIGN_OUT');
}
async function start() {
	const token = localOnly ? 'local' : readFileSync(0, 'utf8').trim();
	if (!token || /\s/.test(token)) throw Error('INVALID_INPUT');
	guest.listen(guestPort, '127.0.0.1');
	await once(guest, 'listening');
	next = spawn(
		process.execPath,
		[
			'node_modules/next/dist/bin/next',
			'start',
			'-H',
			'127.0.0.1',
			'-p',
			String(nextPort),
		],
		{
			stdio: ['ignore', 'ignore', 'inherit'],
			env: {
				PATH: process.env.PATH,
				HOME: process.env.HOME,
				NODE_ENV: 'production',
				NEXT_PUBLIC_API_URL: '/api',
			},
		},
	);
	next.once('exit', () => {
		if (!closing) {
			console.error('Next.js завершился. Проверьте порт ' + nextPort + '.');
			stop(1);
		}
	});
	let ready = false;
	for (let n = 0; n < 25; n++) {
		await delay(400);
		const res = await fetch('http://127.0.0.1:' + nextPort + '/', {
			signal: AbortSignal.timeout(6000),
		}).catch(() => null);
		if (res?.ok) {
			await res.body.cancel();
			ready = true;
			break;
		}
	}
	if (!ready) throw Error('NEXT_TIMEOUT');
	await verify(localOrigin);
	if (localOnly) {
		if (process.env.VIEWTUBE_CHECK_VIDEO) await checkVideo(localOrigin);
		console.log(
			'Проверены приглашение, главная, аватар, API, запросы входа и выхода и проверка Origin.',
		);
		return stop();
	}
	report('Локальное демо готово. Подключаю ngrok…');
	const timeout = setTimeout(() => {
		console.error('Сервер ngrok не ответил за 40 секунд. Проверьте сеть.');
		stop(1);
	}, 40000);
	listener = await ngrok.forward({
		addr: '127.0.0.1:' + guestPort,
		authtoken: token,
		proto: 'http',
		app_protocol: 'http1',
	});
	clearTimeout(timeout);
	const base = new URL(listener.url());
	if (base.protocol !== 'https:') throw Error('HTTPS_REQUIRED');
	demoOrigin = base.origin;
	const invite = base.origin + '/invite/' + key;
	for (let i = 1; i <= 4; i++) {
		try {
			await verify(base.origin);
			report(
				'Через ngrok проверены приглашение, главная, аватар, API и запросы авторизации. Сборка ' +
					buildId,
			);
			break;
		} catch (err) {
			const reason =
				err.message.match(
					/ERR_NGROK_\d+|^HTTP \d+|^(INVITE|HTML|ORIGIN|SIGN_IN|SIGN_OUT)$/,
				)?.[0] ||
				err.cause?.code ||
				err.name;
			report('Проверка ngrok ' + i + ' из 4 — ' + reason);
			if (i === 4) {
				console.error(
					'Внешняя проверка не прошла. Проверьте ссылку сами перед отправкой.',
				);
				break;
			}
			await delay(1500);
		}
	}
	console.log(
		'Приглашение на 3 часа. Изменения сохраняются в общей базе ViewTube.\n\n' +
			invite +
			'\n',
	);
	console.log(
		'Если ngrok покажет предупреждение, нажмите Visit Site. Для остановки нажмите Ctrl+C.',
	);
	setTimeout(() => stop(), 10800000);
	if (process.env.VIEWTUBE_CHECK_VIDEO)
		await checkVideo(base.origin).catch(err =>
			report('Ошибка проверки видео ' + err.name),
		);
}
async function checkVideo(origin) {
	const id = Number(process.env.VIEWTUBE_CHECK_VIDEO);
	if (!Number.isSafeInteger(id) || id < 1) throw Error('VIDEO_ID');
	const { chromium } = require('@playwright/test');
	const browser = await chromium.launch({ channel: 'chrome' });
	try {
		const page = await browser.newPage({ deviceScaleFactor: 2 });
		await page.route(origin + '/**', route =>
			route.continue({
				headers: {
					...route.request().headers(),
					'ngrok-skip-browser-warning': '1',
				},
			}),
		);
		await page.route('http://*:4200/**', route => route.abort());
		await page.route('http://*:8333/**', route => route.abort());
		await page.goto(origin + '/invite/' + key, {
			waitUntil: 'domcontentloaded',
		});
		const channelId = Number(process.env.VIEWTUBE_CHECK_CHANNEL);
		if (Number.isSafeInteger(channelId) && channelId > 0) {
			const selector = `main a[href="/channels/${channelId}"] img`;
			await page.locator(selector).first().scrollIntoViewIfNeeded();
			await page.waitForFunction(selector => {
				const img = document.querySelector(selector);
				return (
					img?.naturalWidth > 0 &&
					decodeURIComponent(img.currentSrc).includes('/media/avatars/')
				);
			}, selector);
		}
		const [details] = await Promise.all([
			page.waitForResponse(origin + '/api/videos/' + id),
			page.goto(origin + '/videos/' + id, { waitUntil: 'domcontentloaded' }),
		]);
		if (!details.ok()) throw Error('VIDEO_API');
		await page
			.locator('video')
			.first()
			.evaluate(v => {
				v.muted = true;
				void v.play();
			});
		await page.waitForFunction(
			() => document.querySelector('video')?.currentTime > 0.3,
		);
		report(
			(channelId
				? 'Аватар канала ' + channelId + ' на главной загружен. '
				: '') +
				'Chrome воспроизвёл видео ' +
				id +
				' через ' +
				origin +
				' (сборка ' +
				buildId +
				').',
		);
	} finally {
		await browser.close();
	}
}
start().catch(e => {
	const code = e.message?.match(/ERR_NGROK_\d+/)?.[0];
	if (code)
		report(
			'Ошибка ngrok ' +
				code +
				' — https://ngrok.com/docs/errors/' +
				code.toLowerCase(),
		);
	else if (e.code === 'EADDRINUSE')
		console.error(
			'Порт ' + guestPort + ' занят. Закройте предыдущее демо через Ctrl+C.',
		);
	else if (e.message === 'INVALID_INPUT')
		console.error('Вставьте только токен со страницы ngrok.');
	else if (!listener && ['NEXT_TIMEOUT', 'HTML', 'INVITE'].includes(e.message))
		console.error('Не прошла проверка локального демо', e.message);
	else
		console.error(
			'Не удалось запустить демо.',
			e.message.match(/^HTTP \d+/)?.[0] || e.cause?.code || e.code || e.name,
		);
	stop(1);
});
