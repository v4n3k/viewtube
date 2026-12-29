'use client';

import type { Video } from '@/entities/video/model';
import { getVideoAccentProps } from '@/entities/video/ui/videoAccent';
import { ExpandableText, RelativeTime } from '@/shared/ui';
import {
	ViewTransition,
	addTransitionType,
	startTransition,
	useState,
	type ReactNode,
} from 'react';
import { useScrollToTitleOnCollapse } from './lib/useScrollToTitleOnCollapse';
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
	const { titleRef, descriptionRef } = useScrollToTitleOnCollapse(isExpanded);

	const changeExpansion = (expanded: boolean) => {
		addTransitionType('video-description');
		setIsExpanded(expanded);
	};

	return (
		<div className={styles.videoDetails} data-video-details>
			<h2 ref={titleRef} className={styles.title}>
				{title}
			</h2>
			<div className={styles.channelAndActions}>
				{channelOverview}
				<div className={styles.actionsContainer}>{videoActions}</div>
			</div>
			<ViewTransition
				default='none'
				update={isExpanded ? 'panel-expand' : 'panel-collapse'}
			>
				<section
					{...getVideoAccentProps(styles.descriptionWrapper, accentColor)}
					aria-label='Video description'
					data-expandable={canExpand}
					onClick={
						canExpand
							? () => startTransition(() => changeExpansion(true))
							: undefined
					}
				>
					<div className={styles.viewsAndDate}>
						<span>{views} views</span>
						<RelativeTime date={createdAt} />
					</div>
					<ExpandableText
						ref={descriptionRef}
						maxLines={2}
						isExpanded={isExpanded}
						onExpandedChange={changeExpansion}
						onOverflowChange={setHasOverflow}
					>
						{description}
					</ExpandableText>
				</section>
			</ViewTransition>
		</div>
	);
};
