import { formatDuration, formatViews } from '@/entities/video/lib';
import type { VideoCardDTO } from '@/entities/video/model';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { Avatar, Link, MediaImage, RelativeTime } from '@/shared/ui';
import type { CSSProperties } from 'react';
import styles from './VideoCard.module.css';

type VideoCardStyle = CSSProperties & {
	'--accent-color': string;
};

interface VideoCardProps {
	video: VideoCardDTO;
}

export const VideoCard = ({ video }: VideoCardProps) => {
	const {
		id,
		title,
		previewUrl,
		accentColor,
		duration,
		views,
		createdAt,
		channelId,
		channelName,
		channelAvatar,
	} = video;

	const channelHref = PATH_GENERATORS.channel(channelId);
	const cardStyle: VideoCardStyle = { '--accent-color': accentColor };

	return (
		<li className={styles.videoCard} style={cardStyle}>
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
				<Link
					className={styles.channelAvatarLink}
					variant='unstyled'
					href={channelHref}
					aria-label={`Open channel ${channelName}`}
					prefetch={false}
				>
					<Avatar src={channelAvatar} size='lg' />
				</Link>

				<div className={styles.videoInfo}>
					<h3 className={styles.title}>
						<Link
							variant='unstyled'
							className={styles.cardLink}
							href={PATH_GENERATORS.video(id)}
							prefetch={false}
						>
							{title}
						</Link>
					</h3>

					<Link
						className={styles.channelName}
						variant='text'
						href={channelHref}
						prefetch={false}
					>
						{channelName}
					</Link>

					<div className={styles.videoStats}>
						<span>{formatViews(views)} views</span>
						<span aria-hidden> • </span>
						<RelativeTime date={createdAt} />
					</div>
				</div>
			</div>
		</li>
	);
};
