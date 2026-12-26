'use client';

import type { Video } from '@/entities/video/model';
import { videoTransition } from '@/entities/video/lib/transitions';
import { VideoPlayer } from '@/entities/video/ui/VideoPlayer';
import { useAddVideoToHistory } from '@/features/video/addVideoToHistory';
import { MediaImage } from '@/shared/ui';
import { ViewTransition } from 'react';
import { VideoSectionDetails } from './VideoSectionDetails';
import styles from './VideoSection.module.css';

interface VideoSectionProps {
	videoId: number;
	video: Video | undefined;
	thumbnail?: string;
	showDetails: boolean;
	currentChannelId: number | null;
	renewSource: () => Promise<string | undefined>;
}

export const VideoSection = ({
	videoId,
	video,
	thumbnail,
	showDetails,
	currentChannelId,
	renewSource,
}: VideoSectionProps) => {
	const { addVideoToHistory } = useAddVideoToHistory();

	return (
		<div className={styles.videoSection}>
			<ViewTransition {...videoTransition(videoId)}>
				<div className={styles.frame} aria-busy={!video}>
					{thumbnail && (
						<MediaImage
							fill
							loading='eager'
							className={styles.preview}
							src={thumbnail}
							alt=''
						/>
					)}
					{video && (
						<VideoPlayer
							src={video.videoUrl}
							previewUrl={video.previewUrl}
							initialPoster={thumbnail}
							onWatch={() => addVideoToHistory(videoId)}
							renewSource={renewSource}
						/>
					)}
				</div>
			</ViewTransition>

			{showDetails && video ? (
				<VideoSectionDetails
					video={video}
					currentChannelId={currentChannelId}
				/>
			) : (
				<div
					role='status'
					aria-label='Loading video'
					className={styles.skeleton}
				/>
			)}
		</div>
	);
};
