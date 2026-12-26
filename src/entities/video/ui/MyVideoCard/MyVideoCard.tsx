'use client';

import { PATH_GENERATORS } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { formatViews } from '@/entities/video/lib';
import { Button, Toggle } from '@/shared/ui';
import { EditIcon, TrashIcon } from '@/shared/ui/icons';
import { useRouter } from 'next/navigation';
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
	onEdit: VideoActionHandler;
	onDelete: VideoActionHandler;
	onToggleVisibility: VisibilityHandler;
}

export const MyVideoCard = memo(function MyVideoCard({
	isUpdating,
	video,
	onEdit,
	onDelete,
	onToggleVisibility,
}: MyVideoCardProps) {
	const router = useRouter();

	const {
		id,
		title,
		description,
		createdAt,
		views,
		commentsCount,
		visibility,
	} = video;

	const handleEditClick = () => {
		onEdit(id);
	};

	const handleDeleteClick = () => {
		onDelete(id);
	};

	const handleVisibilityToggle = (checked: boolean) => {
		onToggleVisibility(id, checked ? 'public' : 'private');
	};

	const handleStatsClick = () => {
		router.push(PATH_GENERATORS.videoStats(id));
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
				<Button onClick={handleStatsClick}>Stats</Button>
			</div>

			<div className={styles.actions}>
				<Button variant='primary' fullWidth onClick={handleEditClick}>
					Edit <EditIcon />
				</Button>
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
