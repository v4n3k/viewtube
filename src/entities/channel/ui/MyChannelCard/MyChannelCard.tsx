'use client';

import { formatDate } from '@/shared/lib/format';
import {
	Button,
	ChannelAvatar,
	ChannelLink,
	ChannelLinkProvider,
} from '@/shared/ui';
import { TrashIcon } from '@/shared/ui/icons';
import clsx from 'clsx';
import { FaCheck } from 'react-icons/fa6';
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

	const handleSelect = () => {
		onSelect(id);
	};

	const handleDelete = () => {
		onDelete(id);
	};

	return (
		<li className={clsx(styles.channelCard, { [styles.selected]: isSelected })}>
			<div className={styles.content}>
				<div className={styles.main}>
					<ChannelLinkProvider channelId={id}>
						<ChannelAvatar
							channelId={id}
							channelName={name}
							className={styles.avatar}
							src={avatarUrl}
						/>
						<div className={styles.details}>
							<h2 className={styles.name}>
								<ChannelLink
									variant='unstyled'
									className={styles.cardLink}
									prefetch={false}
								>
									{name}
								</ChannelLink>
							</h2>
							<ul className={styles.stats}>
								<li className={styles.statItem}>
									{subscribersCount} subscribers
								</li>
								<li className={styles.statItem}>{videosCount} videos</li>
							</ul>
							<p className={styles.createdAt}>
								Created at {formatDate(new Date(createdAt))}
							</p>
						</div>
					</ChannelLinkProvider>
				</div>

				{description && <p className={styles.description}>{description}</p>}

				{showActions && (
					<div className={styles.actions}>
						<Button
							className={styles.actionButton}
							variant={isSelected ? 'success' : 'primary'}
							onClick={handleSelect}
							disabled={isSelecting || isSelected}
						>
							<FaCheck className={styles.buttonIcon} />
							{isSelected ? 'Selected' : 'Select'}
						</Button>

						<Button
							background='outlined'
							variant='danger'
							onClick={handleDelete}
							className={styles.actionButton}
						>
							<TrashIcon className={styles.buttonIcon} />
							Delete
						</Button>
					</div>
				)}
			</div>
		</li>
	);
};
