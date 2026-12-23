import type { ReactNode } from 'react';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { formatDateAgo } from '@/shared/lib/format';
import { Avatar, Link, ExpandableText } from '@/shared/ui';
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
				<Link href={PATH_GENERATORS.channel(channel.id)} hoverEffect='text'>
					<Avatar src={channel.avatarUrl ?? ''} alt={channel.name} size='lg' />
				</Link>

				<div className={styles.content}>
					<div className={styles.header}>
						<Link href={PATH_GENERATORS.channel(channel.id)} hoverEffect='text'>
							{channel.name}
						</Link>
						<span className={styles.date}>{formatDateAgo(createdAt)}</span>
					</div>
					<ExpandableText textClassName={styles.text}>{text}</ExpandableText>
				</div>
			</div>

			{children}
		</li>
	);
}
