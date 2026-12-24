import { API_URL } from '@/shared/api/httpClient/constants';

export async function GET(
	request: Request,
	{ params }: RouteContext<'/media/[kind]/[id]'>,
) {
	const { kind, id } = await params;
	if (!['previews', 'avatars', 'banners'].includes(kind) || !/^\d+$/.test(id)) {
		return new Response(null, { status: 404 });
	}

	const image = await fetch(`${API_URL}/media/${kind}/${id}`, {
		cache: 'no-store',
		redirect: 'error',
		signal: request.signal,
	});
	if (!image.ok) return new Response(null, { status: image.status });

	return new Response(image.body, {
		headers: {
			'Content-Type':
				image.headers.get('Content-Type') ?? 'application/octet-stream',
			'Cache-Control': image.headers.get('Cache-Control') ?? 'no-store',
			'X-Content-Type-Options': 'nosniff',
		},
	});
}
