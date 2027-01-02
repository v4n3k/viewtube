import {
	keys,
	PAGINATION_LIMIT as limit,
	nextPage,
	type PaginatedResponse,
} from '@/shared/api';
import {
	infiniteQueryOptions,
	queryOptions,
	type InfiniteData,
	type QueryClient,
} from '@tanstack/react-query';
import type { ChannelVideoSort, VideoCardDTO, VideoDetailsDTO } from '../model';
import { getFeed, getMyVideos, getPublicVideos, getVideoById } from './api';

export const videoOptions = (id: number, viewer: number | null) =>
	queryOptions({
		queryKey: keys.video(id, viewer),
		queryFn: ({ signal }) => getVideoById(id, signal),
	});

const pagination = { initialPageParam: 1, getNextPageParam: nextPage };

export const feedOptions = (
	feed: Parameters<typeof getFeed>[0] | 'recommended',
	channelId: number | null,
	sort?: ChannelVideoSort,
) =>
	infiniteQueryOptions({
		...pagination,
		queryKey:
			feed === 'recommended'
				? keys.recommendations
				: [...keys.feed(feed, channelId), ...(sort ? [sort] : [])],
		enabled:
			feed === 'recommended' ||
			(channelId !== null && Number.isSafeInteger(channelId) && channelId > 0),
		queryFn: ({ pageParam: page, signal }) => {
			if (feed === 'recommended')
				return getPublicVideos({ page, limit }, signal);
			if (!channelId) throw new Error('Missing channel');
			return getFeed(feed, channelId, { page, limit, sort }, signal);
		},
	});

export const recommendations = () => feedOptions('recommended', null);

export const videoSearchOptions = (q: string, literal?: number) =>
	infiniteQueryOptions({
		...pagination,
		queryKey: literal
			? [...keys.videoSearch(q), 'literal']
			: keys.videoSearch(q),
		queryFn: ({ pageParam: page, signal }) =>
			getPublicVideos(
				{ q, page, limit, ...(literal ? { literal } : {}) },
				signal,
			),
	});

export const myVideosOptions = (channelId: number | null) =>
	infiniteQueryOptions({
		...pagination,
		queryKey: keys.feed('my-videos', channelId),
		enabled: !!channelId,
		queryFn: ({ pageParam: page, signal }) => {
			if (!channelId) throw new Error('Missing channel');
			return getMyVideos(channelId, { page, limit }, signal);
		},
	});

type CatalogChange = {
	channelId: number;
	videoId?: number;
	kind: 'upload' | 'delete' | 'publish' | 'hide';
};

export async function refreshCatalog(
	client: QueryClient,
	{ channelId, videoId, kind }: CatalogChange,
) {
	await Promise.all([
		client.invalidateQueries({ queryKey: keys.channel(channelId) }),
		client.invalidateQueries({
			queryKey: keys.catalogs,
			predicate: query => {
				const [, feed, owner] = query.queryKey;
				if (feed === 'my-videos') return owner === channelId;
				if (feed === 'videos') return owner === channelId;
				if (
					feed === 'recommended' ||
					feed === 'subscribed' ||
					feed === 'search'
				)
					return true;
				// Publishing can put a previously hidden video back into a personal list.
				if (kind === 'publish') return true;
				if (kind === 'upload') return false;
				const data = query.state.data as
					InfiniteData<PaginatedResponse<VideoCardDTO>> | undefined;
				return (
					data?.pages.some(page =>
						page.items.some(item => item.id === videoId),
					) ?? false
				);
			},
		}),
		(kind === 'upload' || kind === 'delete') &&
			client.invalidateQueries({ queryKey: keys.channelLists }),
		videoId &&
			kind !== 'delete' &&
			client.invalidateQueries({ queryKey: keys.video(videoId) }),
	]);
}

export function refreshChannelVideos(client: QueryClient, channelId: number) {
	return client.invalidateQueries({
		queryKey: keys.details,
		predicate: q =>
			(q.state.data as VideoDetailsDTO | undefined)?.channel.id === channelId,
	});
}
