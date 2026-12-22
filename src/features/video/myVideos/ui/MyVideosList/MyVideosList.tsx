'use client';

import { VideoActionHandler, VisibilityHandler } from '@/entities/video/model';
import { MyVideoCard } from '@/entities/video/ui';
import { DataList, InfiniteScroll } from '@/shared/ui';
import { useGetMyVideos } from '../../model';

interface MyVideosListProps {
	isUpdating: boolean;
	onEdit: VideoActionHandler;
	onDelete: VideoActionHandler;
	onToggleVisibility: VisibilityHandler;
}

export const MyVideosList = ({
	isUpdating,
	onEdit,
	onToggleVisibility,
	onDelete,
}: MyVideosListProps) => {
	const {
		data,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isLoading,
		isError,
		error,
	} = useGetMyVideos();

	return (
		<InfiniteScroll
			onFetchMore={fetchNextPage}
			hasMore={hasNextPage && !isError}
			isLoading={isFetchingNextPage}
		>
			<DataList
				dataName='videos'
				title='My videos'
				items={data?.pages.flatMap(page => page.items)}
				isLoading={isLoading}
				isError={isError}
				error={error}
				layout='verticalList'
				gap='xl'
				renderItem={item => (
					<MyVideoCard
						isUpdating={isUpdating}
						video={item}
						onDelete={onDelete}
						onEdit={onEdit}
						onToggleVisibility={onToggleVisibility}
					/>
				)}
			/>
		</InfiniteScroll>
	);
};
