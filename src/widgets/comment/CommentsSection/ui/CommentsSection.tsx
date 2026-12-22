import { CreateCommentForm } from '@/features/comment/createComment';
import { CommentsList } from '@/features/comment/getComments';

interface CommentsSectionProps {
	videoId: number;
	allowComments: boolean;
	canReply: boolean;
}
export function CommentsSection({
	videoId,
	allowComments,
	canReply,
}: CommentsSectionProps) {
	if (!allowComments) return <p>Comments disabled</p>;
	return (
		<>
			{canReply && <CreateCommentForm videoId={videoId} />}
			<CommentsList videoId={videoId} canReply={canReply} />
		</>
	);
}
