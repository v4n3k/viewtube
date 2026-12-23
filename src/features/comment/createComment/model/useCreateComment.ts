'use client';

import {
	createComment,
	updateRepliesCount,
	type CreateCommentParams,
} from '@/entities/comment';
import { requireChannel, useSession } from '@/entities/session';
import { keys } from '@/shared/api';
import {
	useMutation,
	useQueryClient,
	type QueryKey,
} from '@tanstack/react-query';

export function useCreateComment() {
	const { channelId } = useSession();
	const client = useQueryClient();

	async function refresh(queryKey: QueryKey) {
		// Invalidation alone can reuse a first request started before the POST.
		await client.cancelQueries({ queryKey });
		void client.invalidateQueries({ queryKey });
	}

	return useMutation({
		mutationFn: (params: Omit<CreateCommentParams, 'channelId'>) =>
			createComment({ ...params, channelId: requireChannel(channelId) }),
		onSuccess: ({ parentRepliesCount }, { videoId, parentCommentId }) => {
			void client.invalidateQueries({ queryKey: keys.ownCatalogs });
			const list = keys.commentList(videoId);
			if (parentCommentId === null) {
				return refresh(list);
			}

			// If another update is in flight, reconcile it with a fresh list.
			const fetching = client.isFetching({ queryKey: list });
			if (parentRepliesCount !== undefined) {
				updateRepliesCount(
					client,
					videoId,
					parentCommentId,
					parentRepliesCount,
				);
			}
			if (fetching || parentRepliesCount === undefined) {
				void client.invalidateQueries({ queryKey: list });
			}
			return refresh(keys.replies(videoId, parentCommentId));
		},
	});
}
