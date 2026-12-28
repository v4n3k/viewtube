'use client';

import { useSession } from '@/entities/session';
import { feedOptions } from '@/entities/video/api/queries';
import type { VideoCardDTO } from '@/entities/video/model';
import { VideoCard } from '@/entities/video/ui';
import type { PaginatedResponse } from '@/shared/api';
import { DataList, InfiniteScroll } from '@/shared/ui';
import { useInfiniteQuery, type InfiniteData } from '@tanstack/react-query';

type VideoFeedProps = { title?: string } & (
	| { type: 'videos'; channelId: number }
	| { type: 'recommended' | 'history' | 'liked' | 'watchLater' | 'subscribed' }
);

const flatten = (data: InfiniteData<PaginatedResponse<VideoCardDTO>>) =>
	data.pages.flatMap(page => page.items);

function useVideoFeed(props: VideoFeedProps) {
	const { channelId } = useSession();
	const options = feedOptions(
		props.type,
		props.type === 'videos' ? props.channelId : channelId,
	);

	return useInfiniteQuery({ ...options, select: flatten });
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
				renderItem={item => <VideoCard video={item} withChannel={withChannel} />}
			/>
		</InfiniteScroll>
	);
}
