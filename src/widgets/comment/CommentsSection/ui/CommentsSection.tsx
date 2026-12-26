import { CreateCommentForm } from '@/features/comment/createComment';
import { CommentsList } from './CommentsList';
import styles from './CommentsSection.module.css';

interface CommentsSectionProps {
	videoId: number;
	allowComments: boolean;
	canComment: boolean;
}

export function CommentsSection({
	videoId,
	allowComments,
	canComment,
}: CommentsSectionProps) {
	if (!allowComments) {
		return <p>Comments disabled</p>;
	}

	return (
		<section className={styles.section} aria-label='Comments' data-comments>
			{canComment && <CreateCommentForm videoId={videoId} />}
			<CommentsList videoId={videoId} canComment={canComment} />
		</section>
	);
}
