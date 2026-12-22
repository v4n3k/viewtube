'use client';

import { PATH_GENERATORS } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { formatDuration, formatViews } from '@/entities/video/lib';
import { Button, Toggle } from '@/shared/ui';
import { EditIcon, TrashIcon } from '@/shared/ui/icons';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { memo } from 'react';
import { VideoActionHandler, MyVideoDTO, VisibilityHandler } from '../../model';
import Image from 'next/image';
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
		previewUrl,
		duration,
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
			<div className={styles.previewContainer}>
				<Image
					unoptimized
					fill
					className={styles.preview}
					src={previewUrl}
					alt={title}
				/>
				<span className={styles.duration}>{formatDuration(duration)}</span>
			</div>

			<div className={styles.titleAndDescription}>
				<h3 className={styles.title}>
					<NextLink
						href={PATH_GENERATORS.video(id)}
						className={styles.cardLink}
						prefetch={false}
					>
						{title}
					</NextLink>
				</h3>
				<p className={styles.description}>{description}</p>
			</div>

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
