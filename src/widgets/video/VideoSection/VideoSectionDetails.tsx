'use client';

import { ChannelOverview } from '@/entities/channel/ui';
import type { Video } from '@/entities/video/model';
import { useRequireChannel } from '@/features/auth/useRequireChannel';
import { SubscribeToChannelButton } from '@/features/channel/subscribeToChannel';
import { ReactionButtons } from '@/features/video/ReactionButtons';
import { SaveButton } from '@/features/video/saveVideo';
import { VideoDetails } from '../VideoDetails';

interface VideoSectionDetailsProps {
	video: Video;
	currentChannelId: number | null;
}

export function VideoSectionDetails({
	video,
	currentChannelId,
}: VideoSectionDetailsProps) {
	const { id: videoId, isSaved, channel } = video;
	const canSubscribe = currentChannelId !== channel.id;
	const { onRequestChannel, channelRequiredModal } = useRequireChannel();

	return (
		<>
			{channelRequiredModal}
			<VideoDetails
				video={video}
				channelOverview={
					<ChannelOverview
						id={channel.id}
						name={channel.name}
						avatarUrl={channel.avatarUrl}
						subscribersCount={channel.subscribersCount}
						subscriptionButton={
							canSubscribe && (
								<SubscribeToChannelButton
									onRequestChannel={onRequestChannel}
									isSubscribed={channel.isSubscribed}
									subscribedToChannelId={channel.id}
								/>
							)
						}
					/>
				}
				videoActions={
					<>
						<ReactionButtons
							onRequestChannel={onRequestChannel}
							video={video}
						/>
						<SaveButton
							onRequestChannel={onRequestChannel}
							videoId={videoId}
							isSaved={isSaved}
						/>
					</>
				}
			/>
		</>
	);
}
