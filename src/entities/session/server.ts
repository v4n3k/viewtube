import 'server-only';

import { cookies } from 'next/headers';
import { cache } from 'react';
import { getSession } from './api';

export const getServerSession = cache(async () => {
	const token = (await cookies()).get('authToken')?.value;

	if (!token) return null;

	try {
		return await getSession({
			headers: { cookie: 'authToken=' + encodeURIComponent(token) },
		});
	} catch {
		// Retry in the browser. Only a confirmed guest should be redirected.
		return undefined;
	}
});
