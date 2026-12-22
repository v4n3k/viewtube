'use client';

import { ChannelOverview } from '@/entities/channel/ui';
import { SubscribeToChannelButton } from '@/features/channel/subscribeToChannel';
import { useAddVideoToHistory } from '@/features/video/addVideoToHistory';
import { useGetVideo } from '@/features/video/getVideo';
import { ReactionButtons } from '@/features/video/ReactionButtons';
import { SaveButton } from '@/features/video/saveVideo';
import { errors } from '@/shared/lib/errors';
import { CircularLoader, Show } from '@/shared/ui';
import { CommentsSection } from '@/widgets/comment/CommentsSection/ui';
import dynamic from 'next/dynamic';
import { VideoDetails } from '../VideoDetails';
import styles from './VideoWidget.module.css';

const VideoPlayer = dynamic(
	() =>
		import('@/entities/video/ui/VideoPlayer/VideoPlayer').then(
			mod => mod.VideoPlayer,
		),
	{
		ssr: false,
		loading: () => <p>Loading video player...</p>,
	},
);

export const VideoWidget = ({ videoId }: { videoId: number }) => {
	const {
		data: video,
		channelId: currentChannelId,
		isLoading,
		isError,
		refetch,
		renewSource,
	} = useGetVideo(videoId);
	const { addVideoToHistory } = useAddVideoToHistory();

	if (isLoading) return <CircularLoader />;

	if (!video)
		return (
			<div role='alert'>
				{errors.videoUnavailable}{' '}
				{isError && <button onClick={() => refetch()}>Retry</button>}
			</div>
		);

	const { isSaved, channel, videoUrl } = video;

	const {
		id: channelId,
		name,
		avatarUrl,
		subscribersCount,
		isSubscribed,
	} = channel;

	const handleAddVideoToHistory = () => {
		addVideoToHistory(videoId);
	};

	const isGuest = !!currentChannelId && currentChannelId !== channelId;

	return (
		<>
			<div className={styles.videoWidget}>
				<VideoPlayer
					key={videoId}
					src={videoUrl}
					previewUrl={video.previewUrl}
					onWatch={handleAddVideoToHistory}
					renewSource={renewSource}
				/>

				<VideoDetails
					video={video}
					renderChannelOverview={() => (
						<ChannelOverview
							id={channelId}
							name={name}
							avatarUrl={avatarUrl}
							subscribersCount={subscribersCount}
							renderSubscriptionButton={() => (
								<Show when={isGuest}>
									<SubscribeToChannelButton
										isSubscribed={isSubscribed}
										subscribedToChannelId={channelId}
									/>
								</Show>
							)}
						/>
					)}
					renderVideoActions={() =>
						currentChannelId && (
							<>
								<ReactionButtons video={video} />
								<SaveButton videoId={videoId} isSaved={isSaved} />
							</>
						)
					}
				/>
			</div>
			<CommentsSection
				videoId={videoId}
				allowComments={video.allowComments}
				canReply={!!currentChannelId}
			/>
		</>
	);
};
