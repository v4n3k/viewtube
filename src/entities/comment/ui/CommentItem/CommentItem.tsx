import type { ReactNode } from 'react';
import {
	ChannelAvatar,
	ChannelLink,
	ChannelLinkProvider,
	ExpandableText,
	RelativeTime,
} from '@/shared/ui';
import type { Comment } from '../../model';
import styles from './CommentItem.module.css';

export function CommentItem({
	comment,
	children,
}: {
	comment: Comment;
	children?: ReactNode;
}) {
	const { channel, createdAt, text } = comment;

	return (
		<li className={styles.commentItem}>
			<div className={styles.container}>
				<ChannelLinkProvider channelId={channel.id}>
					<ChannelLink aria-label={`Open channel ${channel.name}`}>
						<ChannelAvatar
							channelId={channel.id}
							channelName={channel.name}
							src={channel.avatarUrl}
							alt={channel.name}
							size='lg'
						/>
					</ChannelLink>
					<div className={styles.content}>
						<div className={styles.header}>
							<ChannelLink>{channel.name}</ChannelLink>
							<RelativeTime className={styles.date} date={createdAt} />
						</div>
						<ExpandableText textClassName={styles.text}>{text}</ExpandableText>
					</div>
				</ChannelLinkProvider>
			</div>

			{children}
		</li>
	);
}
