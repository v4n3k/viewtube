import {
	http,
	type PaginatedResponse,
	type PaginationParams,
} from '@/shared/api';
import type { CreateCommentParams, Reply, RootComment } from '../model';

export type RootCommentDTO = Omit<RootComment, 'createdAt'> & {
	createdAt: string;
};
export type ReplyDTO = Omit<Reply, 'createdAt'> & { createdAt: string };

export function getComments(
	videoId: number,
	params: PaginationParams,
	signal: AbortSignal,
) {
	return http.get<PaginatedResponse<RootCommentDTO>>('/comments/' + videoId, {
		params: { ...params },
		signal,
	});
}

export function getReplies(
	commentId: number,
	params: PaginationParams,
	signal: AbortSignal,
) {
	return http.get<PaginatedResponse<ReplyDTO>>(
		'/comments/' + commentId + '/replies',
		{
			params: { ...params },
			signal,
		},
	);
}

export const createComment = (comment: CreateCommentParams) =>
	http.post<{ id: number; parentRepliesCount?: number }>('/comments', comment);
