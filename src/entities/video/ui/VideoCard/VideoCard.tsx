'use client';

import { PATH_GENERATORS } from '@/shared/config/routes';
import { Avatar, Link, MediaImage } from '@/shared/ui';
import NextLink from 'next/link';
import { memo, type CSSProperties } from 'react';
import { formatDateAgo } from '@/shared/lib/format';
import { formatDuration, formatViews } from '../../lib';
import { VideoCardDTO } from '../../model';
import styles from './VideoCard.module.css';

interface VideoCardProps {
	video: VideoCardDTO;
}

export const VideoCard = memo(function VideoCard({ video }: VideoCardProps) {
	const { id, title, previewUrl, accentColor, duration, views } = video;
	const createdAt = new Date(video.createdAt);

	return (
		<li
			className={styles.videoCard}
			style={{ '--accent-color': accentColor ?? '#808080' } as CSSProperties}
		>
			<span aria-hidden className={styles.tint} />
			<div className={styles.previewContainer}>
				<MediaImage
					fill
					sizes='(max-width: 640px) 100vw, (max-width: 960px) 50vw, (max-width: 1400px) 33vw, 25vw'
					className={styles.preview}
					src={previewUrl}
					alt={title}
				/>
				<span className={styles.duration}>{formatDuration(duration)}</span>
			</div>

			<div className={styles.videoDetails}>
				{video.channelId && (
					<Link
						className={styles.channelAvatarLink}
						hoverEffect='text'
						href={PATH_GENERATORS.channel(video.channelId)}
					>
						<Avatar src={video.channelAvatar} size='lg' />
					</Link>
				)}

				<div className={styles.videoInfo}>
					<h3 className={styles.title}>
						<NextLink
							className={styles.cardLink}
							href={PATH_GENERATORS.video(id)}
							prefetch={false}
						>
							{title}
						</NextLink>
					</h3>

					{video.channelId && (
						<Link
							className={styles.channelName}
							hoverEffect='text'
							href={PATH_GENERATORS.channel(video.channelId)}
						>
							{video.channelName}
						</Link>
					)}

					<div className={styles.videoStats}>
						<span>{formatViews(views)} views</span> •{' '}
						<span>{formatDateAgo(createdAt)}</span>
					</div>
				</div>
			</div>
		</li>
	);
});
