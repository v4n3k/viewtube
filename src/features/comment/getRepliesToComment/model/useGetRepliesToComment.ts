'use client';

import { getRepliesToComment } from '@/entities/comment/api';
import { keys } from '@/shared/api';
import { useQuery } from '@tanstack/react-query';

export function useGetRepliesToComment(commentId: number) {
	return useQuery({
		queryKey: keys.replies(commentId),
		queryFn: ({ signal }) => getRepliesToComment(commentId, signal),
		select: data =>
			data.map(reply => ({ ...reply, createdAt: new Date(reply.createdAt) })),
	});
}
