import type { PaginatedResponse, PaginationParams } from '@/shared/api';
interface CommentFields {
	id: number;
	videoId: number;
	text: string;
	parentCommentId: number | null;
	channel: { id: number; name: string; avatarUrl: string };
}
export interface ReplyDTO extends CommentFields {
	createdAt: string;
}
export interface CommentDTO extends ReplyDTO {
	repliesCount: number;
}
export interface Reply extends CommentFields {
	createdAt: Date;
}
export interface Comment extends Reply {
	repliesCount: number;
}
export interface GetCommentsParams extends PaginationParams {
	videoId: number;
}
export type GetCommentsResponse = PaginatedResponse<CommentDTO>;
export interface CreateCommentParams extends Pick<
	Comment,
	'videoId' | 'parentCommentId' | 'text'
> {
	channelId: number;
}
