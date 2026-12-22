'use client';

import { getComments } from '@/entities/comment/api';
import { keys, PAGINATION_LIMIT as limit, nextPage } from '@/shared/api';
import { useInfiniteQuery } from '@tanstack/react-query';

export function useGetComments(videoId: number) {
	return useInfiniteQuery({
		queryKey: keys.comments(videoId),
		enabled: !!videoId,
		queryFn: ({ pageParam: page, signal }) =>
			getComments({ videoId, page, limit }, signal),
		initialPageParam: 1,
		getNextPageParam: nextPage,
		select: data =>
			data.pages.flatMap(page =>
				page.items.map(comment => ({
					...comment,
					createdAt: new Date(comment.createdAt),
				})),
			),
	});
}
