'use client';

import { Link, MediaImage } from '@/shared/ui';
import clsx from 'clsx';
import {
	createContext,
	useContext,
	ViewTransition,
	type ReactNode,
} from 'react';
import { formatDuration } from '../lib';
import type { VideoCardDTO } from '../model';
import { useVideoLink } from './useVideoLink';
import styles from './VideoPreview.module.css';

const VideoLinkContext = createContext<
	ReturnType<typeof useVideoLink>['link'] | null
>(null);

interface VideoPreviewProps {
	video: Pick<VideoCardDTO, 'id' | 'title' | 'previewUrl' | 'duration'>;
	sizes: string;
	className?: string;
	children: ReactNode;
}

export function VideoPreview({
	video,
	sizes,
	className,
	children,
}: VideoPreviewProps) {
	const { ref, transition, link } = useVideoLink(video.id);

	return (
		<>
			<div className={clsx(styles.container, className)}>
				<ViewTransition {...transition}>
					<MediaImage
						ref={ref}
						fill
						sizes={sizes}
						className={styles.preview}
						src={video.previewUrl}
						alt={video.title}
					/>
				</ViewTransition>
				<span className={styles.duration}>
					{formatDuration(video.duration)}
				</span>
			</div>
			<VideoLinkContext value={link}>{children}</VideoLinkContext>
		</>
	);
}

export function VideoTitleLink({ children }: { children: ReactNode }) {
	const link = useContext(VideoLinkContext);
	if (!link) {
		throw new Error('Missing VideoPreview');
	}

	return (
		<Link variant='unstyled' className={styles.cardLink} {...link}>
			{children}
		</Link>
	);
}
