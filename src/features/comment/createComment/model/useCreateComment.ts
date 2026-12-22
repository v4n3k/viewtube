'use client';

import { createComment } from '@/entities/comment/api';
import { requireChannel, useSession } from '@/entities/session';
import { keys } from '@/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useState } from 'react';

export function useCreateComment(
	videoId: number,
	parentCommentId: number | null = null,
) {
	const { channelId } = useSession();
	const [text, setText] = useState('');
	const client = useQueryClient();

	const mutation = useMutation({
		mutationFn: createComment,
		onSuccess: async (_, params) => {
			setText('');
			await Promise.all([
				client.invalidateQueries({ queryKey: keys.comments(params.videoId) }),
				params.parentCommentId !== null &&
					client.invalidateQueries({
						queryKey: keys.replies(params.parentCommentId),
					}),
				client.invalidateQueries({ queryKey: keys.ownCatalogs }),
			]);
		},
	});

	return {
		isPending: mutation.isPending,
		text,
		setText,
		createComment: (onSuccess?: () => void) => {
			if (text.trim() && !mutation.isPending)
				mutation.mutate(
					{
						videoId,
						channelId: requireChannel(channelId),
						parentCommentId,
						text: text.trim(),
					},
					{ onSuccess },
				);
		},
	};
}
