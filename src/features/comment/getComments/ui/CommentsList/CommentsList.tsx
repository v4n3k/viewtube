'use client';

import { loadError } from '@/shared/lib/errors';
import { CommentThread } from './CommentThread';
import { CircularLoader, InfiniteScroll } from '@/shared/ui';
import { useGetComments } from '../../model';
import styles from './CommentsList.module.css';

export const CommentsList = ({
	videoId,
	canReply,
}: {
	videoId: number;
	canReply: boolean;
}) => {
	const {
		data: comments,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isLoading,
		isError,
		error,
	} = useGetComments(videoId);

	if (isLoading) {
		return <CircularLoader paddingY='60px' />;
	}

	if (isError) {
		return <div>{loadError('comments', error)}</div>;
	}

	return (
		<InfiniteScroll
			onFetchMore={fetchNextPage}
			hasMore={hasNextPage}
			isLoading={isFetchingNextPage}
		>
			<ul className={styles.commentsList}>
				{comments?.map(comment => (
					<CommentThread
						canReply={canReply}
						key={comment.id}
						comment={comment}
					/>
				))}
			</ul>
		</InfiniteScroll>
	);
};
