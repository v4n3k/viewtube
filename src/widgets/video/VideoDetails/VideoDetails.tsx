import type { Video } from '@/entities/video/model';
import { ExpandableText, RelativeTime } from '@/shared/ui';
import type { ReactNode } from 'react';
import styles from './VideoDetails.module.css';

interface VideoDetailsProps {
	video: Video;
	renderChannelOverview: () => ReactNode;
	renderVideoActions: () => ReactNode;
}

export const VideoDetails = ({
	video,
	renderChannelOverview,
	renderVideoActions,
}: VideoDetailsProps) => {
	const { title, description, views, createdAt } = video;

	return (
		<div className={styles.videoDetails}>
			<h2 className={styles.title}>{title}</h2>
			<div className={styles.channelAndActions}>
				{renderChannelOverview()}
				<div className={styles.actionsContainer}>{renderVideoActions()}</div>
			</div>
			<div className={styles.descriptionWrapper}>
				<div className={styles.viewsAndDate}>
					<span>{views} views</span>
					<RelativeTime date={createdAt} />
				</div>
				<ExpandableText maxLines={2}>{description}</ExpandableText>
			</div>
		</div>
	);
};
