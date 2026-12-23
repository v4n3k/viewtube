'use client';

import { ChannelOverview } from '@/entities/channel/ui';
import type { Video } from '@/entities/video/model';
import { SubscribeToChannelButton } from '@/features/channel/subscribeToChannel';
import { useAddVideoToHistory } from '@/features/video/addVideoToHistory';
import { ReactionButtons } from '@/features/video/ReactionButtons';
import { SaveButton } from '@/features/video/saveVideo';
import { Show } from '@/shared/ui';
import dynamic from 'next/dynamic';
import { VideoDetails } from '../VideoDetails';
import styles from './VideoSection.module.css';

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

interface VideoSectionProps {
	video: Video;
	currentChannelId: number | null;
	renewSource: () => Promise<string | undefined>;
}

export const VideoSection = ({
	video,
	currentChannelId,
	renewSource,
}: VideoSectionProps) => {
	const { addVideoToHistory } = useAddVideoToHistory();
	const { id: videoId, isSaved, channel, videoUrl } = video;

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

	const canSubscribe = !!currentChannelId && currentChannelId !== channelId;

	return (
		<div className={styles.videoSection}>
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
							<Show when={canSubscribe}>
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
	);
};
