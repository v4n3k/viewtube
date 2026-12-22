import { PATH_GENERATORS } from '@/shared/config/routes';
import { formatDateAgo } from '@/shared/lib/format';
import { Avatar, ExpandableText, Link } from '@/shared/ui';
import clsx from 'clsx';
import { Reply } from '../../model/types';
import styles from './ReplyItem.module.css';

interface ReplyItemProps {
	reply: Reply;
}

export const ReplyItem = ({ reply }: ReplyItemProps) => {
	const { text, createdAt, channel } = reply;

	return (
		<li className={clsx(styles.replyItem)}>
			<div className={styles.container}>
				<Link href={PATH_GENERATORS.channel(channel.id)} hoverEffect='text'>
					<Avatar src={channel.avatarUrl} size='lg' />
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
		</li>
	);
};
