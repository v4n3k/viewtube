import { formatViews } from '@/entities/video/lib';
import type { VideoCardDTO } from '@/entities/video/model';
import {
	ChannelAvatar,
	ChannelLink,
	ChannelLinkProvider,
	RelativeTime,
} from '@/shared/ui';
import type { CSSProperties } from 'react';
import { VideoPreview, VideoTitleLink } from '../VideoPreview';
import styles from './VideoCard.module.css';

type VideoCardStyle = CSSProperties & {
	'--accent-color': string;
};

interface VideoCardProps {
	video: VideoCardDTO;
	withChannel: boolean;
}

export const VideoCard = ({ video, withChannel }: VideoCardProps) => {
	const {
		title,
		accentColor,
		views,
		createdAt,
		channelId,
		channelName,
		channelAvatar,
	} = video;

	const cardStyle: VideoCardStyle = { '--accent-color': accentColor };

	return (
		<li className={styles.videoCard} style={cardStyle}>
			<span aria-hidden className={styles.tint} />
			<VideoPreview
				video={video}
				className={styles.previewContainer}
				sizes='(max-width: 640px) 100vw, (max-width: 960px) 50vw, (max-width: 1400px) 33vw, 25vw'
			>
				<div className={styles.videoDetails}>
					<ChannelLinkProvider channelId={channelId}>
						{withChannel && (
							<ChannelLink
								className={styles.channelAvatarLink}
								variant='unstyled'
								aria-label={`Open channel ${channelName}`}
								prefetch={false}
							>
								<ChannelAvatar src={channelAvatar} size='lg' />
							</ChannelLink>
						)}

						<div className={styles.videoInfo}>
							<h3 className={styles.title}>
								<VideoTitleLink>{title}</VideoTitleLink>
							</h3>
							{withChannel && (
								<ChannelLink className={styles.channelName} prefetch={false}>
									{channelName}
								</ChannelLink>
							)}
							<div className={styles.videoStats}>
								<span>{formatViews(views)} views</span>
								<span aria-hidden> • </span>
								<RelativeTime date={createdAt} />
							</div>
						</div>
					</ChannelLinkProvider>
				</div>
			</VideoPreview>
		</li>
	);
};
