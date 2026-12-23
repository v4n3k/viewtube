'use client';

import { CommentItem, repliesOptions } from '@/entities/comment';
import { isResourceUnavailableError } from '@/shared/api';
import { loadError } from '@/shared/lib/errors';
import { Button, CircularLoader, ErrorState } from '@/shared/ui';
import { useInfiniteQuery } from '@tanstack/react-query';
import styles from './RepliesList.module.css';

export function RepliesList({
	videoId,
	commentId,
}: {
	videoId: number;
	commentId: number;
}) {
	const {
		data: replies,
		isLoading,
		isFetching,
		hasNextPage,
		isFetchingNextPage,
		isFetchNextPageError,
		fetchNextPage,
		refetch,
		error,
	} = useInfiniteQuery(repliesOptions(videoId, commentId));

	if (isLoading) {
		return <CircularLoader paddingY='40px' />;
	}

	return (
		<div className={styles.replies}>
			{replies && !isResourceUnavailableError(error) && (
				<ul className={styles.repliesList}>
					{replies.map(reply => (
						<CommentItem key={reply.id} comment={reply} />
					))}
				</ul>
			)}
			{error ? (
				<ErrorState
					message={loadError('replies', error)}
					isRetrying={isFetching}
					onRetry={() => (isFetchNextPageError ? fetchNextPage() : refetch())}
				/>
			) : (
				hasNextPage && (
					<Button
						background='transparent'
						disabled={isFetching}
						isLoading={isFetchingNextPage}
						onClick={() => fetchNextPage()}
					>
						Show more replies
					</Button>
				)
			)}
		</div>
	);
}
