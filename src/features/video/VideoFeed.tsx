'use client';

import { useSession } from '@/entities/session';
import { feedOptions } from '@/entities/video/api/queries';
import type { ChannelVideoSort, VideoCardDTO } from '@/entities/video/model';
import { VideoCard } from '@/entities/video/ui';
import type { PaginatedResponse } from '@/shared/api';
import { DataList, InfiniteScroll } from '@/shared/ui';
import {
	keepPreviousData,
	useInfiniteQuery,
	type InfiniteData,
} from '@tanstack/react-query';

type VideoFeedProps = { title?: string } & (
	| { type: 'videos'; channelId: number; sort: ChannelVideoSort }
	| { type: 'recommended' | 'history' | 'liked' | 'watchLater' | 'subscribed' }
);

const flatten = (data: InfiniteData<PaginatedResponse<VideoCardDTO>>) =>
	data.pages.flatMap(page => page.items);

function useVideoFeed(props: VideoFeedProps) {
	const { channelId } = useSession();
	const options = feedOptions(
		props.type,
		props.type === 'videos' ? props.channelId : channelId,
		props.type === 'videos' ? props.sort : undefined,
	);

	return useInfiniteQuery({
		...options,
		select: flatten,
		// Keep the grid tall enough to retain scroll while the new order loads.
		placeholderData: props.type === 'videos' ? keepPreviousData : undefined,
	});
}

export function VideoFeed(props: VideoFeedProps) {
	const {
		data,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isLoading,
		isError,
		error,
		isFetching,
		isFetchNextPageError,
		refetch,
	} = useVideoFeed(props);

	const withChannel = props.type !== 'videos';

	return (
		<InfiniteScroll
			onFetchMore={fetchNextPage}
			hasMore={hasNextPage && !isError && !isFetching}
			isLoading={isFetchingNextPage && !isError}
		>
			<DataList
				dataName='videos'
				title={props.title}
				items={data}
				isLoading={isLoading}
				isError={isError}
				error={error}
				isRetrying={isFetching}
				onRetry={() => (isFetchNextPageError ? fetchNextPage() : refetch())}
				renderItem={item => (
					<VideoCard video={item} withChannel={withChannel} />
				)}
			/>
		</InfiniteScroll>
	);
}
