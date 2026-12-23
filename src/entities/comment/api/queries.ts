import {
	keys,
	nextPage,
	PAGINATION_LIMIT,
	type PaginatedResponse,
} from '@/shared/api';
import {
	infiniteQueryOptions,
	type InfiniteData,
	type QueryClient,
} from '@tanstack/react-query';
import {
	getComments,
	getReplies,
	type RootCommentDTO,
	type ReplyDTO,
} from './comment';

type Pages<T> = InfiniteData<PaginatedResponse<T>>;

function selectComments<T extends RootCommentDTO | ReplyDTO>(data: Pages<T>) {
	return data.pages.flatMap(page =>
		page.items.map(({ createdAt, ...comment }) => ({
			...comment,
			createdAt: new Date(createdAt),
		})),
	);
}

export const commentsOptions = (videoId: number) =>
	infiniteQueryOptions({
		queryKey: keys.commentList(videoId),
		initialPageParam: 1,
		getNextPageParam: nextPage,
		queryFn: ({ pageParam: page, signal }) =>
			getComments(videoId, { page, limit: PAGINATION_LIMIT }, signal),
		select: selectComments<RootCommentDTO>,
	});

export const repliesOptions = (videoId: number, commentId: number) =>
	infiniteQueryOptions({
		queryKey: keys.replies(videoId, commentId),
		initialPageParam: 1,
		getNextPageParam: nextPage,
		queryFn: ({ pageParam: page, signal }) =>
			getReplies(commentId, { page, limit: 10 }, signal),
		select: selectComments<ReplyDTO>,
	});

export function updateRepliesCount(
	client: QueryClient,
	videoId: number,
	parentId: number,
	repliesCount: number,
) {
	client.setQueryData<Pages<RootCommentDTO>>(
		keys.commentList(videoId),
		data =>
			data && {
				...data,
				pages: data.pages.map(page => ({
					...page,
					items: page.items.map(comment =>
						comment.id === parentId ? { ...comment, repliesCount } : comment,
					),
				})),
			},
	);
}
