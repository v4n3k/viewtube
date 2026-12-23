interface CommentBase {
	id: number;
	videoId: number;
	text: string;
	createdAt: Date;
	channel: { id: number; name: string; avatarUrl: string | null };
}

export interface RootComment extends CommentBase {
	parentCommentId: null;
	repliesCount: number;
}

export interface Reply extends CommentBase {
	parentCommentId: number;
}

export type Comment = RootComment | Reply;

export interface CreateCommentParams {
	videoId: number;
	channelId: number;
	parentCommentId: number | null;
	text: string;
}
