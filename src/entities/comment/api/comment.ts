import { http } from '@/shared/api';
import type {
	CreateCommentParams,
	GetCommentsParams,
	GetCommentsResponse,
	ReplyDTO,
} from '../model/types';

export function getComments(
	{ videoId, ...params }: GetCommentsParams,
	signal: AbortSignal,
) {
	return http.get<GetCommentsResponse>('/comments/' + videoId, {
		params,
		signal,
	});
}

export const createComment = (comment: CreateCommentParams) =>
	http.post<{ id: number }>('/comments', comment);

export const getRepliesToComment = (commentId: number, signal: AbortSignal) =>
	http.get<ReplyDTO[]>('/comments/' + commentId + '/replies', { signal });
