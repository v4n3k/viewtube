'use client';

import { keys } from '@/shared/api';
import { useQuery } from '@tanstack/react-query';
import { getSession } from './api';

export function useSession() {
	const query = useQuery({
		queryKey: keys.session,
		queryFn: ({ signal }) => getSession({ signal }),
		retry: false,
		refetchOnWindowFocus: 'always',
	});
	const session = query.data;
	return {
		session,
		userId: session?.userId ?? null,
		channelId: session?.channelId ?? null,
		isAuth: !!session,
		get isPending() {
			return query.isPending;
		},
		get isFetching() {
			return query.isFetching;
		},
		get isError() {
			return query.isError;
		},
		refetch: query.refetch,
	};
}
