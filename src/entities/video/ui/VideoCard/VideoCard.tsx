'use client';

import { PATH_GENERATORS } from '@/shared/config/routes';
import { Avatar, Link } from '@/shared/ui';
import NextLink from 'next/link';
import { memo, useState, useEffect } from 'react';
import { useExtractColors } from 'react-extract-colors';
import { formatDateAgo } from '@/shared/lib/format';
import { formatDuration, formatViews } from '../../lib';
import { VideoCardDTO } from '../../model';
import Image from 'next/image';
import styles from './VideoCard.module.css';

interface VideoCardProps {
	video: VideoCardDTO;
}

const colors = new Map<number, string>();
function PreviewColor({ id, url }: { id: number; url: string }) {
	const { lighterColor } = useExtractColors(url, { format: 'rgb' });
	useEffect(() => {
		if (!lighterColor) return;
		colors.set(id, lighterColor);
		if (colors.size > 200) colors.delete(colors.keys().next().value!);
	}, [id, lighterColor]);
	return (
		<span
			aria-hidden
			className={styles.tint}
			style={{ backgroundColor: lighterColor ?? undefined }}
		/>
	);
}
export const VideoCard = memo(function VideoCard({ video }: VideoCardProps) {
	const { id, title, previewUrl, duration, views } = video;
	const createdAt = new Date(video.createdAt);
	const [hovered, setHovered] = useState(false);
	const [cached] = useState(() => colors.get(id));
	return (
		<li
			className={styles.videoCard}
			onPointerEnter={() => setHovered(true)}
			onFocus={() => setHovered(true)}
		>
			{cached ? (
				<span
					aria-hidden
					className={styles.tint}
					style={{ backgroundColor: cached }}
				/>
			) : (
				hovered && <PreviewColor id={id} url={previewUrl} />
			)}
			<div className={styles.previewContainer}>
				<Image
					unoptimized
					fill
					loading='lazy'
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
