'use client';

import { PATH_GENERATORS } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { formatViews } from '@/entities/video/lib';
import { Button, ButtonLink, Toggle } from '@/shared/ui';
import { EditIcon, TrashIcon } from '@/shared/ui/icons';
import { memo } from 'react';
import type {
	VideoActionHandler,
	MyVideoDTO,
	VisibilityHandler,
} from '@/entities/video/model';
import { VideoPreview, VideoTitleLink } from '../VideoPreview';
import styles from './MyVideoCard.module.css';

interface MyVideoCardProps {
	isUpdating: boolean;
	video: MyVideoDTO;
	onDelete: VideoActionHandler;
	onToggleVisibility: VisibilityHandler;
}

export const MyVideoCard = memo(function MyVideoCard({
	isUpdating,
	video,
	onDelete,
	onToggleVisibility,
}: MyVideoCardProps) {
	const {
		id,
		title,
		description,
		createdAt,
		views,
		commentsCount,
		visibility,
	} = video;

	const handleDeleteClick = () => {
		onDelete(id);
	};

	const handleVisibilityToggle = (checked: boolean) => {
		onToggleVisibility(id, checked ? 'public' : 'private');
	};

	return (
		<li className={styles.myVideoCard}>
			<VideoPreview
				video={video}
				className={styles.previewContainer}
				sizes='240px'
			>
				<div className={styles.titleAndDescription}>
					<h3 className={styles.title}>
						<VideoTitleLink>{title}</VideoTitleLink>
					</h3>
					<p className={styles.description}>{description}</p>
				</div>
			</VideoPreview>

			<div className={styles.stats}>
				<span>{formatDate(new Date(createdAt))}</span>
				<span>{formatViews(views)} views</span>
				<span>{commentsCount} comments</span>
			</div>

			<div className={styles.visibility}>
				<Toggle
					disabled={isUpdating}
					checked={visibility === 'public'}
					onChange={handleVisibilityToggle}
					label='Public'
				/>
				<ButtonLink href={PATH_GENERATORS.videoStats(id)}>Stats</ButtonLink>
			</div>

			<div className={styles.actions}>
				<ButtonLink
					variant='primary'
					fullWidth
					href={PATH_GENERATORS.editVideo(id)}
				>
					Edit <EditIcon />
				</ButtonLink>
				<Button
					background='outlined'
					variant='danger'
					onClick={handleDeleteClick}
				>
					Delete <TrashIcon />
				</Button>
			</div>
		</li>
	);
});
