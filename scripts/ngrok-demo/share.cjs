const http = require('node:http');
const { randomBytes } = require('node:crypto');
const { spawn } = require('node:child_process');
const localOnly = process.argv.includes('--check-local');
const nextPort = localOnly ? 3477 : 3467;
const guestPort = localOnly ? 3478 : 3468;
const key = randomBytes(24).toString('hex');
const cookie = '__Host-viewtube_demo=' + key;
const guest = http.createServer((req, res) => {
	res.setHeader('Cache-Control', 'private, no-store');
	res.setHeader('Referrer-Policy', 'no-referrer');
	res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
	res.setHeader('X-Frame-Options', 'DENY');
	const empty = (status, headers = {}) =>
		res.writeHead(status, { 'Content-Length': '0', ...headers }).end();
	const deny = (status = 404) => empty(status);
	if (!['GET', 'HEAD'].includes(req.method)) return deny(405);
	if (req.url === '/invite/' + key) {
		return empty(303, {
			'set-cookie':
				cookie + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=10800',
			location: '/',
		});
	}
	if (!(req.headers.cookie || '').split(/;\s*/).includes(cookie)) return deny();
	const path = req.url.split('?')[0];
	if (
		/^\/(subscriptions|my-videos|my-channels|history|watch-later|liked-videos|upload-video|create-channel|settings)$/.test(
			path,
		)
	) {
		return empty(307, { location: '/auth/sign-in' });
	}
	const api =
		/^\/api\/(auth\/check_token|videos(\/\d+)?|channels\/\d+(\/videos)?|comments\/\d+(\/replies)?)$/.test(
			path,
		);
	const page =
		/^\/(|videos\/\d+|channels\/\d+|results|auth\/sign-(in|up)|favicon\.ico|avatar-placeholder\.svg|media\/(avatars|banners|previews)\/\d+|_next\/image|_next\/static\/(?:[\w.\-/()\[\]]|%(?:5[BbDd]|28|29))+)$/.test(
			path,
		);
	if ((!api && !page) || path.includes('..')) return deny();
	const headers = {};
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
			port: api ? 4200 : nextPort,
			path: req.url,
			method: req.method,
			headers,
			agent: false,
		},
		up => {
			for (const h of [
				'content-type',
				'content-length',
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
	proxy.setTimeout(30000, () => proxy.destroy());
	proxy.on('error', err => {
		if (res.destroyed) return;
		console.error('Ошибка запроса', api ? 'API' : 'Next.js', err.code);
		if (!res.headersSent) deny(502);
		else res.destroy();
	});
	res.on('close', () => proxy.destroy());
	proxy.end();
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
	await verify('http://127.0.0.1:' + guestPort);
	const denied = await fetch('http://127.0.0.1:' + guestPort + '/api/videos', {
		method: 'POST',
		headers: { cookie },
		signal: AbortSignal.timeout(5000),
	});
	if (denied.status !== 405) throw Error('GUEST_WRITE');
	if (localOnly) {
		if (process.env.VIEWTUBE_CHECK_VIDEO)
			await checkVideo('http://127.0.0.1:' + guestPort);
		console.log('Проверены приглашение, главная, аватар, API и запрет записи.');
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
	const invite = base.origin + '/invite/' + key;
	for (let i = 1; i <= 4; i++) {
		try {
			await verify(base.origin);
			report(
				'Через ngrok проверены гостевой доступ, главная, аватар и API. Сборка ' +
					buildId,
			);
			break;
		} catch (err) {
			const reason =
				err.message.match(/ERR_NGROK_\d+|^HTTP \d+|^INVITE$|^HTML$/)?.[0] ||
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
	console.log('Гостевая ссылка для просмотра на 3 часа\n\n' + invite + '\n');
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
