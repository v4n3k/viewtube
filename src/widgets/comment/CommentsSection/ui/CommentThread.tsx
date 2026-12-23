'use client';

import { CommentItem, type RootComment } from '@/entities/comment';
import { CreateCommentForm } from '@/features/comment/createComment';
import { Button } from '@/shared/ui';
import { ArrowDownIcon, ArrowUpIcon } from '@/shared/ui/icons';
import { useState } from 'react';
import { RepliesList } from './RepliesList';
import styles from './CommentThread.module.css';

export function CommentThread({
	comment,
	canComment,
}: {
	comment: RootComment;
	canComment: boolean;
}) {
	const [isReplying, setReplying] = useState(false);
	const [expanded, setExpanded] = useState(false);
	const { id, videoId, repliesCount } = comment;

	return (
		<CommentItem comment={comment}>
			<div className={styles.actions}>
				{canComment && !isReplying && (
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
			{expanded && repliesCount > 0 && (
				<RepliesList videoId={videoId} commentId={id} />
			)}
			{canComment && isReplying && (
				<CreateCommentForm
					videoId={videoId}
					parentCommentId={id}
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
