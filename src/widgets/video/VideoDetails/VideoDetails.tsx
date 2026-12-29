'use client';

import type { Video } from '@/entities/video/model';
import { getVideoAccentProps } from '@/entities/video/ui/videoAccent';
import { ExpandableText, RelativeTime } from '@/shared/ui';
import { type ReactNode, startTransition, useState } from 'react';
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
	const { title, description, views, createdAt, accentColor } = video;
	const [isExpanded, setIsExpanded] = useState(false);
	const [hasOverflow, setHasOverflow] = useState(false);
	const canExpand = hasOverflow && !isExpanded;

	const expandDescription = () => {
		startTransition(() => setIsExpanded(true));
	};

	return (
		<div className={styles.videoDetails} data-video-details>
			<h2 className={styles.title}>{title}</h2>
			<div className={styles.channelAndActions}>
				{channelOverview}
				<div className={styles.actionsContainer}>{videoActions}</div>
			</div>
			<section
				{...getVideoAccentProps(styles.descriptionWrapper, accentColor)}
				aria-label='Video description'
				data-expandable={canExpand}
				onClick={canExpand ? expandDescription : undefined}
			>
				<div className={styles.viewsAndDate}>
					<span>{views} views</span>
					<RelativeTime date={createdAt} />
				</div>
				<ExpandableText
					maxLines={2}
					isExpanded={isExpanded}
					onExpandedChange={setIsExpanded}
					onOverflowChange={setHasOverflow}
				>
					{description}
				</ExpandableText>
			</section>
		</div>
	);
};
