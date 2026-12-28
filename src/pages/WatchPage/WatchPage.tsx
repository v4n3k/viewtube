'use client';

import { useSession } from '@/entities/session';
import { useGetVideo } from '@/features/video/getVideo';
import { errors } from '@/shared/lib/errors';
import { useAfterPaint } from '@/shared/lib/useAfterPaint';
import { ErrorState } from '@/shared/ui';
import { CommentsSection } from '@/widgets/comment/CommentsSection';
import { VideoSection } from '@/widgets/video/VideoSection';
import { useVideoOpeningTransition } from './useVideoOpeningTransition';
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
	const { isOpening, thumbnailSrc } = useVideoOpeningTransition(videoId);
	const showDetails = useAfterPaint(!isOpening && !!video);

	if (!isOpening && !video && !isLoading) {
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
				video={isOpening ? undefined : video}
				thumbnailSrc={thumbnailSrc}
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
