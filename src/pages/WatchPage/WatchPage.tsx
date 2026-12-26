'use client';

import { useSession } from '@/entities/session';
import { useGetVideo } from '@/features/video/getVideo';
import { errors } from '@/shared/lib/errors';
import { useAfterPaint } from '@/shared/lib/useAfterPaint';
import { ErrorState } from '@/shared/ui';
import { CommentsSection } from '@/widgets/comment/CommentsSection';
import { VideoSection } from '@/widgets/video/VideoSection';
import { useWatchTransition } from './useWatchTransition';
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
	const { opening, thumbnail } = useWatchTransition(videoId);
	const showDetails = useAfterPaint(!opening && !!video);

	if (!opening && !video && !isLoading) {
		return (
			<ErrorState
				message={errors.videoUnavailable}
				onRetry={isError ? () => refetch() : undefined}
				isRetrying={isFetching}
			/>
		);
	}

	return (
		<div className={styles.page}>
			<VideoSection
				videoId={videoId}
				video={opening ? undefined : video}
				thumbnail={thumbnail}
				showDetails={showDetails}
				currentChannelId={channelId}
				renewSource={renewSource}
			/>
			{showDetails && video && (
				<CommentsSection
					videoId={video.id}
					allowComments={video.allowComments}
					canComment={channelId !== null}
				/>
			)}
		</div>
	);
}
