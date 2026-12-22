'use client';

import { errors } from '@/shared/lib/errors';
import { deleteChannel as deleteChannelApi } from '@/entities/channel/api';
import type { VideoCardDTO, VideoDetailsDTO } from '@/entities/video/model';
import type { Reply } from '@/entities/comment/model';
import { keys, type PaginatedResponse } from '@/shared/api';
import {
	type InfiniteData,
	type Query,
	useMutation,
	useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'react-toastify';

// The server cascades channel deletion to videos, subscriptions and comments.
function affectedByDeletion(query: Query, channelId: number) {
	const [kind, id, owner] = query.queryKey;
	const data = query.state.data;

	switch (kind) {
		case 'videos': {
			if (owner === channelId || id === 'my-videos') return true;
			const feed = data as
				InfiniteData<PaginatedResponse<VideoCardDTO>> | undefined;
			return !!feed?.pages.some(page =>
				page.items.some(item => item.channelId === channelId),
			);
		}
		case 'video': {
			const video = data as VideoDetailsDTO | undefined;
			// Details also include the author's subscriber count.
			return (
				owner === channelId ||
				video?.channel.id === channelId ||
				!!video?.channel.isSubscribed
			);
		}
		case 'channel':
			// Subscriber counts can change on any channel the removed profile followed.
			return true;
		case 'myChannels':
		case 'comments':
		case 'stats':
			// Aggregate counts can change even when a deleted reply or reaction isn't cached.
			return true;
		case 'replies':
			return !!(data as Reply[] | undefined)?.some(
				reply => reply.channel.id === channelId,
			);
		default:
			return false;
	}
}

export const useDeleteChannel = () => {
	const queryClient = useQueryClient();

	const mutation = useMutation({
		mutationFn: (channelId: number) => deleteChannelApi(channelId),

		onSuccess: async (_, channelId) => {
			await queryClient.invalidateQueries({ queryKey: keys.session });
			await queryClient.invalidateQueries({
				predicate: query => affectedByDeletion(query, channelId),
			});
			toast.success('Channel deleted successfully');
		},

		onError: () => {
			toast.error(errors.deleteChannel);
		},
	});

	return {
		deleteChannel: mutation.mutate,
		isPending: mutation.isPending,
	};
};
