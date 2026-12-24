import { API_URL } from '@/shared/api/httpClient/constants';
import { type NextRequest, NextResponse } from 'next/server';

export const config = { matcher: '/_next/image' };

export async function proxy(request: NextRequest) {
	const path = request.nextUrl.searchParams.get('url');
	if (!path || !/^\/media\/(avatars|banners|previews)\/\d+$/.test(path)) {
		return new Response(null, { status: 400 });
	}
	if (path.startsWith('/media/previews/')) {
		const access = await fetch(API_URL + path, {
			method: 'HEAD',
			cache: 'no-store',
			redirect: 'error',
		});
		if (!access.ok) return new Response(null, { status: access.status });
	}
	return NextResponse.next();
}
