'use client';

import { formatDate } from '@/shared/lib/format';
import {
	Button,
	ChannelAvatar,
	ChannelLink,
	ChannelLinkProvider,
} from '@/shared/ui';
import { TrashIcon } from '@/shared/ui/icons';
import { FiCheck } from 'react-icons/fi';
import type { Channel } from '../../model';
import styles from './MyChannelCard.module.css';

interface MyChannelCardProps {
	channel: Channel;
	isSelected: boolean;
	isSelecting: boolean;
	showActions: boolean;
	onSelect: (channelId: number) => void;
	onDelete: (channelId: number) => void;
}

export const MyChannelCard = ({
	channel,
	isSelected,
	isSelecting,
	showActions,
	onSelect,
	onDelete,
}: MyChannelCardProps) => {
	const {
		id,
		name,
		description,
		avatarUrl,
		videosCount,
		subscribersCount,
		createdAt,
	} = channel;

	return (
		<li className={styles.channelCard}>
			<ChannelLinkProvider channelId={id}>
				<ChannelAvatar
					channelId={id}
					channelName={name}
					className={styles.avatar}
					src={avatarUrl}
					size='xl'
					aria-hidden
				/>
				<h3 className={styles.name}>
					<ChannelLink
						variant='unstyled'
						className={styles.cardLink}
						prefetch={false}
					>
						{name}
					</ChannelLink>
				</h3>
			</ChannelLinkProvider>

			<p className={styles.stats}>
				<span>
					{subscribersCount.toLocaleString('en-US')}{' '}
					{subscribersCount === 1 ? 'subscriber' : 'subscribers'}
				</span>
				<span>
					{videosCount.toLocaleString('en-US')}{' '}
					{videosCount === 1 ? 'video' : 'videos'}
				</span>
			</p>
			{description && <p className={styles.description}>{description}</p>}
			<p className={styles.createdAt}>Created {formatDate(createdAt)}</p>

			{showActions && (
				<div className={styles.actions}>
					{isSelected ? (
						<span className={styles.selected}>
							<FiCheck size={18} aria-hidden />
							Selected
						</span>
					) : (
						<Button
							className={styles.selectButton}
							background='outlined'
							onClick={() => onSelect(id)}
							disabled={isSelecting}
						>
							Select
						</Button>
					)}
					<Button
						background='transparent'
						variant='secondary'
						aria-label={`Delete ${name}`}
						title='Delete channel'
						onClick={() => onDelete(id)}
						className={styles.deleteButton}
					>
						<TrashIcon size={18} aria-hidden />
					</Button>
				</div>
			)}
		</li>
	);
};
