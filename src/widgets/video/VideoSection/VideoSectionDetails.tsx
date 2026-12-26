import { ChannelOverview } from '@/entities/channel/ui';
import type { Video } from '@/entities/video/model';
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
	const canSubscribe =
		currentChannelId !== null && currentChannelId !== channel.id;

	return (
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
								isSubscribed={channel.isSubscribed}
								subscribedToChannelId={channel.id}
							/>
						)
					}
				/>
			}
			videoActions={
				currentChannelId !== null && (
					<>
						<ReactionButtons video={video} />
						<SaveButton videoId={videoId} isSaved={isSaved} />
					</>
				)
			}
		/>
	);
}
