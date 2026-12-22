'use client';

import { useSession } from '@/entities/session';
import { getVideoById } from '@/entities/video/api';
import { HttpError, keys } from '@/shared/api';
import { useQuery } from '@tanstack/react-query';

export function useGetVideo(videoId: number) {
	const viewer = useSession();

	const valid = Number.isSafeInteger(videoId) && videoId > 0;

	const query = useQuery({
		queryKey: keys.video(videoId, viewer.channelId),
		queryFn: ({ signal }) => getVideoById(videoId, signal),
		select: data => ({ ...data, createdAt: new Date(data.createdAt) }),
		enabled: valid && viewer.session !== undefined,
	});

	const sessionFailed = viewer.isError && viewer.session === undefined;

	return {
		data:
			query.error instanceof HttpError &&
			[401, 403, 404].includes(query.error.status)
				? undefined
				: query.data,
		channelId: viewer.channelId,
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
