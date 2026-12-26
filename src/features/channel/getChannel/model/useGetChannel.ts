'use client';

import { getChannel } from '@/entities/channel/api';
import type { useSession } from '@/entities/session';
import { HttpError, keys } from '@/shared/api';
import { useQuery } from '@tanstack/react-query';

export function useGetChannel(
	id: number | null,
	viewer: ReturnType<typeof useSession>,
) {
	const valid = id !== null && Number.isSafeInteger(id) && id > 0;

	const query = useQuery({
		queryKey: keys.channel(id ?? 0, viewer.channelId),
		queryFn: ({ signal }) => getChannel(Number(id), signal),
		enabled: valid && viewer.session !== undefined,
	});

	if (valid && viewer.isError && viewer.session === undefined) {
		return {
			data: undefined,
			isLoading: false,
			isFetching: viewer.isFetching,
			failure: 'session' as const,
			refetch: viewer.refetch,
		};
	}

	const notFound =
		query.error instanceof HttpError && query.error.status === 404;
	return {
		data: notFound ? undefined : query.data,
		isFetching: query.isFetching,
		isLoading: valid && (viewer.isPending || query.isLoading),
		failure: query.isError && !notFound ? ('channel' as const) : undefined,
		refetch: query.refetch,
	};
}
