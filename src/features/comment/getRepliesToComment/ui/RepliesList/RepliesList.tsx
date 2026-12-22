'use client';

import { loadError } from '@/shared/lib/errors';
import { useGetRepliesToComment } from '../../model';
import { ReplyItem } from '@/entities/comment/ui/ReplyItem/ReplyItem';
import { CircularLoader } from '@/shared/ui';
import styles from './RepliesList.module.css';

export function RepliesList({ commentId }: { commentId: number }) {
	const {
		data: replies,
		isLoading,
		isError,
		error,
	} = useGetRepliesToComment(commentId);
	if (isLoading) {
		return <CircularLoader paddingY='60px' />;
	}

	if (isError) {
		return <div>{loadError('replies', error)}</div>;
	}

	return (
		<ul className={styles.repliesList}>
			{replies?.map(reply => (
				<ReplyItem key={reply.id} reply={reply} />
			))}
		</ul>
	);
}
