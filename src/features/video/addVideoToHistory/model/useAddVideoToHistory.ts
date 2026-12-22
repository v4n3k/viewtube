'use client';

import { useSession } from '@/entities/session';
import type { VideoDetailsDTO } from '@/entities/video/model';
import { addVideoToHistory } from '@/entities/video/api';
import { keys } from '@/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useAddVideoToHistory() {
	const { channelId } = useSession();
	const client = useQueryClient();

	const mutation = useMutation({
		mutationFn: addVideoToHistory,
		onSuccess: (_, params) => {
			client.setQueriesData<VideoDetailsDTO>(
				{ queryKey: keys.video(params.videoId) },
				old => (old ? { ...old, views: old.views + 1 } : old),
			);
			return Promise.all([
				client.invalidateQueries({
					queryKey: keys.feed('history', params.channelId),
				}),
				client.invalidateQueries({
					queryKey: keys.stats(params.videoId, 'view'),
				}),
			]);
		},
	});

	return {
		isPending: mutation.isPending,
		addVideoToHistory: (videoId: number) => {
			if (channelId) {
				mutation.mutate({ channelId, videoId });
			}
		},
	};
}
