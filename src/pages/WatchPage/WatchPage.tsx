'use client';

import { useSession } from '@/entities/session';
import { useGetVideo } from '@/features/video/getVideo';
import { errors } from '@/shared/lib/errors';
import { CircularLoader, ErrorState } from '@/shared/ui';
import { CommentsSection } from '@/widgets/comment/CommentsSection';
import { VideoSection } from '@/widgets/video/VideoSection';
import styles from './WatchPage.module.css';

export function WatchPage({ videoId }: { videoId: number }) {
	const { channelId } = useSession();
	const {
		data: video,
		isLoading,
		isFetching,
		isError,
		refetch,
		renewSource,
	} = useGetVideo(videoId);

	if (isLoading) return <CircularLoader />;

	if (!video)
		return (
			<ErrorState
				message={errors.videoUnavailable}
				onRetry={isError ? () => refetch() : undefined}
				isRetrying={isFetching}
			/>
		);

	return (
		<div className={styles.page}>
			<VideoSection
				video={video}
				currentChannelId={channelId}
				renewSource={renewSource}
			/>
			<CommentsSection
				key={video.id}
				videoId={video.id}
				allowComments={video.allowComments}
				canComment={channelId !== null}
			/>
		</div>
	);
}
