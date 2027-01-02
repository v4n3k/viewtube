'use client';

import { PATH_GENERATORS } from '@/shared/config/routes';
import { formatCompactNumber, formatDate } from '@/shared/lib/format';
import { formatViews } from '@/entities/video/lib';
import { Button, ButtonLink, DropdownMenu, Toggle } from '@/shared/ui';
import {
	CommentsIcon,
	EditIcon,
	LikeIcon,
	PrivateIcon,
	PublicIcon,
	StatsIcon,
	TrashIcon,
	ViewsIcon,
} from '@/shared/ui/icons';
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
		likesCount,
		commentsCount,
		visibility,
	} = video;
	const isPublic = visibility === 'public';
	const editHref = PATH_GENERATORS.editVideo(id);
	const statsHref = PATH_GENERATORS.videoStats(id);
	const date = formatDate(new Date(createdAt));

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
				<time dateTime={createdAt}>{date}</time>
				<div className={styles.counts}>
					<span title={`${views} views`}>
						<ViewsIcon role='img' aria-label='Views' />
						{formatCompactNumber(views)}
					</span>
					<span title={`${likesCount} likes`}>
						<LikeIcon role='img' aria-label='Likes' />
						{formatCompactNumber(likesCount)}
					</span>
					<span title={`${commentsCount} comments`}>
						<CommentsIcon role='img' aria-label='Comments' />
						{formatCompactNumber(commentsCount)}
					</span>
				</div>
			</div>

			<div className={styles.visibility}>
				{isPublic ? <PublicIcon aria-hidden /> : <PrivateIcon aria-hidden />}
				{isPublic ? 'Public' : 'Private'}
			</div>

			<div className={styles.actions}>
				<DropdownMenu
					label={`Actions for ${title}`}
					items={[
						{ label: 'Edit', icon: <EditIcon aria-hidden />, href: editHref },
						{
							label: 'Stats',
							icon: <StatsIcon aria-hidden />,
							href: statsHref,
						},
						{
							label: isPublic ? 'Make private' : 'Make public',
							icon: isPublic ? (
								<PrivateIcon aria-hidden />
							) : (
								<PublicIcon aria-hidden />
							),
							disabled: isUpdating,
							onSelect: () => handleVisibilityToggle(!isPublic),
						},
						{
							label: 'Delete',
							icon: <TrashIcon aria-hidden />,
							danger: true,
							onSelect: handleDeleteClick,
						},
					]}
				/>
			</div>

			<div className={styles.mobileStats}>
				<span>{date}</span>
				<span>{formatViews(views)} views</span>
				<span>{commentsCount} comments</span>
			</div>

			<div className={styles.mobileVisibility}>
				<Toggle
					disabled={isUpdating}
					checked={isPublic}
					onChange={handleVisibilityToggle}
					label='Public'
				/>
				<ButtonLink href={statsHref}>Stats</ButtonLink>
			</div>

			<div className={styles.mobileActions}>
				<ButtonLink variant='primary' fullWidth href={editHref}>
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
