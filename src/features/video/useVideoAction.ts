'use client';

import { useSession, requireChannel } from '@/entities/session';
import {
	likeVideo,
	dislikeVideo,
	unlikeVideo,
	undislikeVideo,
	addVideoToWatchLater,
	deleteVideoFromWatchLater,
} from '@/entities/video/api';
import type { VideoActionParams } from '@/entities/video/model';
import { keys } from '@/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

function useVideoAction<T>(
	videoId: number,
	feed: 'liked' | 'watchLater',
	action: (params: VideoActionParams, value: T) => Promise<void>,
) {
	const { channelId } = useSession();
	const client = useQueryClient();

	return useMutation({
		mutationFn: (value: T) =>
			action({ channelId: requireChannel(channelId), videoId }, value),
		onSuccess: () => {
			const invalidations = [
				client.invalidateQueries({ queryKey: keys.video(videoId) }),
				client.invalidateQueries({ queryKey: keys.feed(feed, channelId) }),
			];

			if (feed === 'liked') {
				invalidations.push(
					client.invalidateQueries({ queryKey: keys.stats(videoId) }),
					client.invalidateQueries({ queryKey: keys.ownCatalogs }),
				);
			}

			return Promise.all(invalidations);
		},
	});
}

const reactions = {
	like: likeVideo,
	dislike: dislikeVideo,
	unlike: unlikeVideo,
	undislike: undislikeVideo,
};

export function useVideoReaction(videoId: number) {
	return useVideoAction(
		videoId,
		'liked',
		(params, action: keyof typeof reactions) => reactions[action](params),
	);
}

export function useToggleSaveVideo(videoId: number) {
	return useVideoAction(videoId, 'watchLater', (params, save: boolean) =>
		save ? addVideoToWatchLater(params) : deleteVideoFromWatchLater(params),
	);
}
