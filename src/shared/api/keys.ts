import { PAGINATION_LIMIT } from './httpClient/constants';

export type Feed =
	'liked' | 'watchLater' | 'history' | 'subscribed' | 'my-videos' | 'videos';

export const keys = {
	session: ['session'] as const,
	catalogs: ['videos'] as const,
	ownCatalogs: ['videos', 'my-videos'] as const,
	channelLists: ['channels'] as const,
	details: ['video'] as const,
	recommendations: ['videos', 'recommended', PAGINATION_LIMIT] as const,
	videoSearch: (query: string) =>
		['videos', 'search', query, PAGINATION_LIMIT] as const,
	channelSearch: (query: string, limit: number) =>
		['channels', 'search', query, limit] as const,
	feed: (feed: Feed, channelId: number | null) =>
		['videos', feed, channelId, PAGINATION_LIMIT] as const,
	video: (videoId: number, viewer?: number | null) =>
		viewer === undefined
			? (['video', videoId] as const)
			: (['video', videoId, viewer] as const),
	channel: (channelId: number, viewer?: number | null) =>
		viewer === undefined
			? (['channel', channelId] as const)
			: (['channel', channelId, viewer] as const),
	myChannels: (userId: number | null) => ['channels', 'mine', userId] as const,
	comments: (videoId: number) => ['comments', videoId] as const,
	commentList: (videoId: number) =>
		['comments', videoId, 'list', PAGINATION_LIMIT] as const,
	replies: (videoId: number, commentId: number) =>
		['comments', videoId, 'replies', commentId] as const,
	stats: (videoId: number, ...filters: string[]) =>
		['stats', videoId, ...filters] as const,
};
