'use client';

import { useSession } from '@/entities/session';
import { getVideoStats, type GetVideoStatsParams } from '@/entities/video/api';
import { keys } from '@/shared/api';
import { useQuery } from '@tanstack/react-query';

export function useGetVideoStats(params: GetVideoStatsParams) {
	const { videoId, startDate, endDate, metricType, granularity } = params;
	const { userId } = useSession();

	return useQuery({
		queryKey: keys.stats(
			videoId,
			metricType,
			String(userId),
			granularity,
			startDate,
			endDate,
		),
		queryFn: ({ signal }) => getVideoStats(params, signal),
		enabled: !!userId,
	});
}
