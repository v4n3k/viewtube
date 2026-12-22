'use client';

import type { Comment } from '@/entities/comment/model';
import { CommentItem } from '@/entities/comment/ui';
import { Button } from '@/shared/ui';
import { ArrowDownIcon, ArrowUpIcon } from '@/shared/ui/icons';
import { useState } from 'react';
import { CreateReplyForm } from '../../../createReply';
import { RepliesList } from '../../../getRepliesToComment';
import styles from './CommentThread.module.css';

export function CommentThread({
	comment,
	canReply,
}: {
	comment: Comment;
	canReply: boolean;
}) {
	const [isReplying, setReplying] = useState(false);
	const [expanded, setExpanded] = useState(false);
	const { id, videoId, repliesCount } = comment;

	return (
		<CommentItem comment={comment}>
			<div className={styles.actions}>
				{canReply && (
					<Button
						className={styles.replyButton}
						onClick={() => setReplying(true)}
					>
						Reply
					</Button>
				)}
				{repliesCount > 0 && (
					<Button
						aria-expanded={expanded}
						className={styles.replyButton}
						background='transparent'
						onClick={() => setExpanded(value => !value)}
					>
						{repliesCount} {repliesCount === 1 ? 'reply' : 'replies'}{' '}
						{expanded ? <ArrowUpIcon /> : <ArrowDownIcon />}
					</Button>
				)}
			</div>
			{expanded && <RepliesList commentId={id} />}
			{canReply && isReplying && (
				<CreateReplyForm
					videoId={videoId}
					commentId={id}
					onCancel={() => setReplying(false)}
					onSuccess={() => {
						setReplying(false);
						setExpanded(true);
					}}
				/>
			)}
		</CommentItem>
	);
}
