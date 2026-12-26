import type { Video } from '@/entities/video/model';
import { ExpandableText, RelativeTime } from '@/shared/ui';
import type { ReactNode } from 'react';
import styles from './VideoDetails.module.css';

interface VideoDetailsProps {
	video: Video;
	channelOverview: ReactNode;
	videoActions: ReactNode;
}

export const VideoDetails = ({
	video,
	channelOverview,
	videoActions,
}: VideoDetailsProps) => {
	const { title, description, views, createdAt } = video;

	return (
		<div className={styles.videoDetails} data-video-details>
			<h2 className={styles.title}>{title}</h2>
			<div className={styles.channelAndActions}>
				{channelOverview}
				<div className={styles.actionsContainer}>{videoActions}</div>
			</div>
			<section
				className={styles.descriptionWrapper}
				aria-label='Video description'
			>
				<div className={styles.viewsAndDate}>
					<span>{views} views</span>
					<RelativeTime date={createdAt} />
				</div>
				<ExpandableText maxLines={2}>{description}</ExpandableText>
			</section>
		</div>
	);
};
