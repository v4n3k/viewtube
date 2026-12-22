'use client';

import { useSession } from '@/entities/session';
import { myVideosOptions } from '@/entities/video/api/queries';
import { useInfiniteQuery } from '@tanstack/react-query';

export function useGetMyVideos() {
	const { channelId } = useSession();
	return useInfiniteQuery(myVideosOptions(channelId));
}
