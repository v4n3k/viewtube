'use client';

import { getChannel } from '@/entities/channel/api';
import type { useSession } from '@/entities/session';
import { keys } from '@/shared/api';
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

	const sessionFailed = viewer.isError && viewer.session === undefined;

	return {
		data: query.data,
		isFetching: query.isFetching,
		isLoading: valid && (viewer.isPending || query.isLoading),
		isError: sessionFailed || query.isError,
		error: query.error,
		refetch: sessionFailed ? viewer.refetch : query.refetch,
	};
}
