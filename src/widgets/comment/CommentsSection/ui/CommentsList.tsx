'use client';

import { commentsOptions } from '@/entities/comment';
import { isResourceUnavailableError } from '@/shared/api';
import { loadError } from '@/shared/lib/errors';
import { CircularLoader, ErrorState, InfiniteScroll } from '@/shared/ui';
import { useInfiniteQuery } from '@tanstack/react-query';
import { CommentThread } from './CommentThread';
import styles from './CommentsList.module.css';

export function CommentsList({
	videoId,
	canComment,
}: {
	videoId: number;
	canComment: boolean;
}) {
	const {
		data: comments,
		isLoading,
		isFetching,
		hasNextPage,
		isFetchingNextPage,
		isFetchNextPageError,
		fetchNextPage,
		refetch,
		error,
	} = useInfiniteQuery(commentsOptions(videoId));

	if (isLoading) {
		return <CircularLoader paddingY='60px' />;
	}

	if (comments?.length === 0 && !error) {
		return <p>No comments yet.</p>;
	}

	return (
		<>
			{comments && !isResourceUnavailableError(error) && (
				<InfiniteScroll
					onFetchMore={fetchNextPage}
					hasMore={hasNextPage && !isFetching && !error}
					isLoading={isFetchingNextPage && !error}
				>
					<ul className={styles.commentsList}>
						{comments.map(comment => (
							<CommentThread
								key={comment.id}
								comment={comment}
								canComment={canComment}
							/>
						))}
					</ul>
				</InfiniteScroll>
			)}
			{error && (
				<ErrorState
					message={loadError('comments', error)}
					isRetrying={isFetching}
					onRetry={() => (isFetchNextPageError ? fetchNextPage() : refetch())}
				/>
			)}
		</>
	);
}
