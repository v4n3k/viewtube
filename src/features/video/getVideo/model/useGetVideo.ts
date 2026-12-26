'use client';

import { useSession } from '@/entities/session';
import { videoOptions } from '@/entities/video/api/queries';
import { isResourceUnavailableError } from '@/shared/api';
import { useQuery } from '@tanstack/react-query';

export function useGetVideo(videoId: number) {
	const viewer = useSession();

	const valid = Number.isSafeInteger(videoId) && videoId > 0;

	const query = useQuery({
		...videoOptions(videoId, viewer.channelId),
		select: data => ({ ...data, createdAt: new Date(data.createdAt) }),
		enabled: valid && viewer.session !== undefined,
	});

	const sessionFailed = viewer.isError && viewer.session === undefined;

	return {
		data: isResourceUnavailableError(query.error) ? undefined : query.data,
		isFetching: query.isFetching,
		isLoading: valid && (viewer.isPending || query.isLoading),
		isError: sessionFailed || query.isError,
		error: query.error,
		refetch: sessionFailed ? viewer.refetch : query.refetch,
		renewSource: async () => {
			const result = await query.refetch();
			return result.isSuccess ? result.data.videoUrl : undefined;
		},
	};
}
