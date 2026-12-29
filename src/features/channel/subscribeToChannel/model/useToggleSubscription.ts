'use client';

import {
	subscribeToChannel,
	unsubscribeFromChannel,
} from '@/entities/channel/api';
import { requireChannel, useSession } from '@/entities/session';
import { refreshChannelVideos } from '@/entities/video/api/queries';
import { keys } from '@/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useToggleSubscription(target: number) {
	const { channelId } = useSession();
	const client = useQueryClient();

	return useMutation({
		mutationFn: async (subscribe: boolean) => {
			const subscriberChannelId = requireChannel(channelId);

			if (subscribe) {
				await subscribeToChannel({
					subscriberChannelId,
					subscribeToChannelId: target,
				});
			} else {
				await unsubscribeFromChannel({
					subscriberChannelId,
					unsubscribeFromChannelId: target,
				});
			}
		},

		onSuccess: () => {
			return Promise.all([
				client.invalidateQueries({ queryKey: keys.channel(target) }),
				refreshChannelVideos(client, target),
				client.invalidateQueries({
					queryKey: keys.feed('subscribed', channelId),
				}),
				client.invalidateQueries({ queryKey: keys.channelLists }),
			]);
		},
	});
}
